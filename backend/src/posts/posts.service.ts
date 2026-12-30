import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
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
    await ref.set(post);
    return { id: ref.id, ...post };
  }

  async get(id: string): Promise<Post> {
    const doc = await this.posts.doc(id).get();
    if (!doc.exists) throw new NotFoundException('Post not found');
    return { id: doc.id, ...doc.data() } as Post;
  }

  async byAuthor(authorId: string): Promise<Post[]> {
    const result = await this.posts.where('authorId', '==', authorId).orderBy('createdAt', 'desc').limit(50).get();
    return result.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Post);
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
