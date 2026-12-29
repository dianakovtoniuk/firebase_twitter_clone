import { useState, type SubmitEvent } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  updatePassword,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { errorMessage } from '../auth/errors';
import { ui } from '../auth/ui';

export function PasswordForm({ user }: { user: User }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<string>) {
    setError('');
    setNotice('');
    setPending(true);
    try {
      setNotice(await action());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, current));
      await updatePassword(user, next);
      setCurrent('');
      setNext('');
      return 'Password changed.';
    });
  }

  return (
    <form className={ui.stack} onSubmit={handleSubmit}>
      <label className={ui.label}>
        Current password
        <input className={ui.input} type="password" autoComplete="current-password" required
          value={current} onChange={(e) => setCurrent(e.target.value)} />
      </label>
      <label className={ui.label}>
        New password
        <input className={ui.input} type="password" autoComplete="new-password" required minLength={6}
          value={next} onChange={(e) => setNext(e.target.value)} />
      </label>
      <button type="button" className={`${ui.link} self-end text-sm`} disabled={pending}
        onClick={() => run(async () => {
          await sendPasswordResetEmail(auth, user.email!);
          return 'Reset link sent.';
        })}>
        Forgot password?
      </button>
      {error && <p role="alert" className={ui.error}>{error}</p>}
      {notice && <p role="status" className={ui.notice}>{notice}</p>}
      <button className={ui.primary} disabled={pending}>{pending ? 'Please wait…' : 'Change password'}</button>
    </form>
  );
}
