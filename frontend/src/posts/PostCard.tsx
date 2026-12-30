import { useState } from 'react';
import { api } from '../lib/api';
import { ui } from '../auth/ui';
import { PostForm } from './PostForm';
import type { Post } from './types';

type Props = { post: Post; uid: string; onChanged: (next: Post | null) => void };

export function PostCard({ post, uid, onChanged }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    try {
      await api(`/posts/${post.id}`, { method: 'DELETE' });
      onChanged(null);
    } catch {
      setError('Could not delete. Try again.');
    }
  }

  async function saved() {
    try {
      onChanged(await api<Post>(`/posts/${post.id}`));
      setEditing(false);
    } catch {
      setError('Saved, but could not refresh. Reload the page.');
    }
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-field">
      {!editing && post.imageURL && <img src={post.imageURL} alt="" className="max-h-80 w-full object-cover" />}
      <div className="flex flex-col gap-3 p-5">
        {editing ? (
          <PostForm uid={uid} post={post} onSaved={saved} onCancel={() => setEditing(false)} />
        ) : (
          <>
            <p className="text-sm text-muted">
              <a className={ui.link} href={`#/u/${post.authorId}`}>{post.author?.name ?? 'Dwitter user'}</a>
              {' · '}{new Date(post.createdAt).toLocaleDateString('en-GB')}
            </p>
            <h3 className="text-lg font-bold break-words">{post.title}</h3>
            <p className="break-words whitespace-pre-wrap">{post.text}</p>
            {post.authorId === uid && (
              <div className="flex gap-4">
                <button className={ui.link} onClick={() => setEditing(true)}>Edit</button>
                <button className={ui.link} onClick={() => (confirming ? remove() : setConfirming(true))}>
                  {confirming ? 'Confirm delete' : 'Delete'}
                </button>
              </div>
            )}
          </>
        )}
        {error && <p role="alert" className={ui.error}>{error}</p>}
      </div>
    </article>
  );
}
