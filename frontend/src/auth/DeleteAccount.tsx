import { useRef, useState, type SubmitEvent } from 'react';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPhoneNumber,
  reauthenticateWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { errorMessage } from './errors';
import { withRecaptcha } from './recaptcha';
import { ui } from './ui';

export function DeleteAccount({ user, onCancel }: { user: User; onCancel: () => void }) {
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const captcha = useRef<HTMLDivElement>(null);

  const providers = user.providerData.map((p) => p.providerId);
  const method = providers.includes('password') ? 'password' : providers.includes('google.com') ? 'google' : 'phone';

  async function confirmIdentity() {
    if (method === 'password') {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password));
    } else if (method === 'google') {
      await reauthenticateWithPopup(user, new GoogleAuthProvider());
    } else if (confirmation) {
      await confirmation.confirm(code);
    } else {
      setConfirmation(
        await withRecaptcha(captcha.current!, (verifier) =>
          reauthenticateWithPhoneNumber(user, user.phoneNumber!, verifier),
        ),
      );
      return false;
    }
    return true;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      if (!(await confirmIdentity())) return;
      const response = await fetch('/api/me', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${await user.getIdToken(true)}` },
      });
      if (!response.ok) throw new Error(`Delete failed: ${response.status}`);
      await signOut(auth);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={`${ui.stack} border-t border-line pt-4`} onSubmit={handleSubmit}>
      <p className={ui.error}>This permanently deletes your account. It cannot be undone.</p>
      {method === 'password' && (
        <label className={ui.label}>
          Enter your password to confirm
          <input className={ui.input} type="password" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
      )}
      {confirmation && (
        <label className={ui.label}>
          Code from SMS
          <input className={ui.input} inputMode="numeric" autoComplete="one-time-code" required
            value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
      )}
      {error && <p role="alert" className={ui.error}>{error}</p>}
      <button className={ui.primary} disabled={pending}>
        {pending ? 'Please wait…' : method === 'phone' && !confirmation ? 'Send code' : 'Delete forever'}
      </button>
      <button type="button" className={ui.secondary} disabled={pending} onClick={onCancel}>Cancel</button>
      <div ref={captcha} />
    </form>
  );
}
