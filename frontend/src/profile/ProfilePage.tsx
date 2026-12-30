import { useState } from 'react';
import type { User } from 'firebase/auth';
import { DeleteAccount } from '../auth/DeleteAccount';
import { ui } from '../auth/ui';
import { PostList } from '../posts/PostList';
import { PostForm } from '../posts/PostForm';
import { PasswordForm } from './PasswordForm';
import { ProfileForm } from './ProfileForm';

const card = 'rounded-3xl border border-line bg-field p-6';

export function ProfilePage({ user }: { user: User }) {
  const [deleting, setDeleting] = useState(false);
  const [version, setVersion] = useState(0);
  const hasPassword = user.providerData.some((p) => p.providerId === 'password');

  return (
    <>
              <section className={card}>
          <h1 className={ui.title}>Your profile</h1>
          <ProfileForm user={user} />
        </section>
        <section className={card}>
          <h2 className={ui.title}>New post</h2>
          <PostForm uid={user.uid} onSaved={() => setVersion((v) => v + 1)} />
        </section>
        <h2 className="font-display text-xl font-semibold">My posts</h2>
        <PostList key={version} path="/posts" uid={user.uid} />
        {hasPassword && (
          <section className={card}>
            <h2 className={ui.title}>Change password</h2>
            <PasswordForm user={user} />
          </section>
        )}
        <section className={card}>
          {deleting ? (
            <DeleteAccount user={user} onCancel={() => setDeleting(false)} />
          ) : (
            <button className={ui.link} onClick={() => setDeleting(true)}>Delete my account</button>
          )}
        </section>
    </>
  );
}
