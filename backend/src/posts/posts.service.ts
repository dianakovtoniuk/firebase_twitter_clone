import { ForbiddenException, BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { getFirestore, type Query } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { findAuthors } from '../common/authors.js';
import { storagePath } from '../common/storage-url.js';
import type { PostInput } from './post.validation.js';

export type Post = PostInput & {
  id: string;
  authorId: string;
  createdAt: number;
  updatedAt: number;
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
};

@Injectable()
export class PostsService {
  private get posts() {
    return getFirestore().collection('posts');
  }

  async create(authorId: string, input: PostInput): Promise<Post> {
    const ref = this.posts.doc();
    const now = Date.now();
    const post = { ...input, authorId, createdAt: now, updatedAt: now, likeCount: 0, dislikeCount: 0, commentCount: 0 };
    // Feed ranking: newer days first, then the most liked and commented within a day
    const rank = { day: Math.floor(now / 86_400_000), score: 0 };
    await ref.set({ ...post, ...rank });
    return { id: ref.id, ...post };
  }

  async get(id: string): Promise<Post> {
    const doc = await this.posts.doc(id).get();
    if (!doc.exists) throw new NotFoundException('Post not found');
    return { id: doc.id, ...doc.data() } as Post;
  }

  byAuthor(authorId: string, cursor?: string) {
    return this.page(this.posts.where('authorId', '==', authorId).orderBy('createdAt', 'desc'), cursor);
  }

  feed(cursor?: string) {
    const query = this.posts.orderBy('day', 'desc').orderBy('score', 'desc').orderBy('createdAt', 'desc');
    return this.page(query, cursor);
  }

  // Cursor pagination: the cursor is the id of the last post on the previous page
  private async page(query: Query, cursor?: string, size = 10) {
    if (cursor) {
      const last = /^\w+$/.test(cursor) ? await this.posts.doc(cursor).get() : null;
      if (!last?.exists) throw new BadRequestException('Invalid cursor');
      query = query.startAfter(last);
    }
    // One extra document tells whether there is a next page
    const { docs } = await query.limit(size + 1).get();
    const posts = docs.slice(0, size).map((doc) => ({ id: doc.id, ...doc.data() }) as Post);
    const authors = posts.length ? await findAuthors(posts.map((p) => p.authorId)) : new Map();
    return {
      items: posts.map((post) => ({ ...post, author: authors.get(post.authorId) ?? null })),
      nextCursor: docs.length > size ? posts.at(-1)!.id : null,
    };
  }

  async update(id: string, uid: string, input: PostInput): Promise<Post> {
    const previous = await this.own(id, uid);
    const changes = { ...input, updatedAt: Date.now() };
    await this.posts.doc(id).update(changes);
    if (previous.imageURL !== input.imageURL) await this.removeImage(previous.imageURL);
    return { ...previous, ...changes };
  }

  async remove(id: string, uid: string) {
    const post = await this.own(id, uid);
    await this.posts.doc(id).delete();
    await this.removeImage(post.imageURL);
  }

  private async own(id: string, uid: string) {
    const post = await this.get(id);
    if (post.authorId !== uid) throw new ForbiddenException('Not your post');
    return post;
  }

  // Runs after the database write; a leftover file must not fail a request that already succeeded
  private async removeImage(url: string | null) {
    const path = storagePath(url);
    if (path) await getStorage().bucket().file(path).delete().catch(console.error);
  }
}
