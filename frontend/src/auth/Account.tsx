import { useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { DeleteAccount } from './DeleteAccount';
import { ui } from './ui';

export function Account({ user }: { user: User }) {
  const [deleting, setDeleting] = useState(false);

  return (
    <div className={ui.stack}>
      <h1 className={ui.title}>Your account</h1>
      <p>Signed in as {user.displayName ?? user.email ?? user.phoneNumber}.</p>
      <button className={ui.secondary} onClick={() => signOut(auth)}>Log out</button>
      {deleting ? (
        <DeleteAccount user={user} onCancel={() => setDeleting(false)} />
      ) : (
        <button className={ui.link} onClick={() => setDeleting(true)}>Delete my account</button>
      )}
    </div>
  );
}
