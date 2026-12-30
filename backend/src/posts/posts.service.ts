import { Injectable, NotFoundException } from '@nestjs/common';
import { getFirestore } from 'firebase-admin/firestore';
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
}
