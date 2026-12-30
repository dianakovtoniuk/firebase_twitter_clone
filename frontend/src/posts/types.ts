export type Author = { uid: string; name: string; photoURL: string | null };
export type Post = {
  id: string;
  authorId: string;
  author: Author | null;
  title: string;
  text: string;
  imageURL: string | null;
  createdAt: number;
  likeCount: number;
  commentCount: number;
};
export type Page = { items: Post[]; nextCursor: string | null };
