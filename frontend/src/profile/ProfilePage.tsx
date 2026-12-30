import { useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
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
      <header className="flex items-center justify-between bg-[#3b0a24] px-5 py-4 text-[#fff0f5]">
        <strong className="font-display text-xl text-[#ff8fbc]">Dwitter</strong>
        <button className="font-bold" onClick={() => signOut(auth)}>Log out</button>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8">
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
      </main>
    </>
  );
}
