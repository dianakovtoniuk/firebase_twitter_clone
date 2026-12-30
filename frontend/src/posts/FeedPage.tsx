import { useState } from 'react';
import { ui } from '../auth/ui';
import { PostForm } from './PostForm';
import { PostList } from './PostList';

export function FeedPage({ uid }: { uid: string }) {
  const [version, setVersion] = useState(0);

  return (
    <>
      <section className="rounded-3xl border border-line bg-field p-6">
        <h1 className={ui.title}>New post</h1>
        <PostForm uid={uid} onSaved={() => setVersion((v) => v + 1)} />
      </section>
      <h2 className="font-display text-xl font-semibold">Feed</h2>
      <PostList key={version} path="/posts/feed" uid={uid} />
    </>
  );
}
