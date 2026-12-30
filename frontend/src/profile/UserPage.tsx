import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ui } from '../auth/ui';
import { PostList } from '../posts/PostList';
import type { Author } from '../posts/types';

export function UserPage({ id, uid }: { id: string; uid: string }) {
  const [profile, setProfile] = useState<(Author & { bio: string }) | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Author & { bio: string }>(`/users/${id}`).then(setProfile, () => setError('User not found.'));
  }, [id]);

  if (!profile) return <p className={error ? ui.error : ui.notice}>{error || 'Loading…'}</p>;

  return (
    <>
      <section className="flex items-center gap-4 rounded-3xl border border-line bg-field p-6">
        {profile.photoURL && (
          <img src={profile.photoURL} alt="" referrerPolicy="no-referrer" className="size-20 rounded-full object-cover" />
        )}
        <div>
          <h1 className="font-display text-xl font-semibold">{profile.name}</h1>
          <p className="text-muted">{profile.bio}</p>
        </div>
      </section>
      <PostList path={`/posts?author=${id}`} uid={uid} />
    </>
  );
}
