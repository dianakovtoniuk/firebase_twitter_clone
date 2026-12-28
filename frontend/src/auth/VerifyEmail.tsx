import { useState } from 'react';
import { sendEmailVerification, signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ui } from './ui';

export function VerifyEmail({ user }: { user: User }) {
  const [message, setMessage] = useState('');

  async function resend() {
    try {
      await sendEmailVerification(user);
      setMessage('Email sent.');
    } catch {
      setMessage('Could not send the email. Try again later.');
    }
  }

  async function checkVerification() {
    try {
      await user.reload();
      if (!user.emailVerified) {
        setMessage('Email is not verified yet.');
        return;
      }
      await user.getIdToken(true);
      window.location.reload();
    } catch {
      setMessage('Could not check. Try again.');
    }
  }

  return (
    <div className={ui.stack}>
      <h1 className={ui.title}>Check your inbox</h1>
      <p>We sent a verification link to {user.email}.</p>
      <button className={ui.primary} onClick={checkVerification}>I have verified</button>
      <button className={ui.secondary} onClick={resend}>Resend email</button>
      <button className={ui.link} onClick={() => signOut(auth)}>Log out</button>
      {message && <p role="status" className={ui.notice}>{message}</p>}
    </div>
  );
}
