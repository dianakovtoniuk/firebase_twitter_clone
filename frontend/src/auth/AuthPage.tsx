import { useRef, useState, type SubmitEvent } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { withRecaptcha } from './recaptcha';
import { errorMessage } from './errors';
import { ui } from './ui';

type Mode = 'signIn' | 'signUp' | 'reset' | 'phone';

const titles: Record<Mode, string> = {
  signIn: 'Welcome back',
  signUp: 'Create account',
  reset: 'Reset password',
  phone: 'Sign in with SMS',
};

export function AuthPage() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const captcha = useRef<HTMLDivElement>(null);

  function switchMode(next: Mode) {
    setMode(next);
    setError('');
    setNotice('');
    setConfirmation(null);
    setCode('');
  }

  async function run(action: () => Promise<unknown>) {
    setError('');
    setNotice('');
    setPending(true);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  async function sendCode() {
    setConfirmation(
      await withRecaptcha(captcha.current!, (verifier) => signInWithPhoneNumber(auth, phone, verifier)),
    );
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      if (mode === 'signIn') {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (mode === 'signUp') {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(user);
      } else if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email);
        setNotice('If this account exists, a reset link is on its way.');
      } else if (confirmation) {
        await confirmation.confirm(code);
      } else {
        await sendCode();
      }
    });
  }

  const submitLabel = {
    signIn: 'Welcome back',
    signUp: 'Sign up',
    reset: 'Send reset link',
    phone: confirmation ? 'Confirm code' : 'Send code',
  }[mode];

  return (
    <>
      <h1 className={ui.title}>{titles[mode]}</h1>
      <form className={ui.stack} onSubmit={handleSubmit}>
        {mode !== 'phone' && (
          <label className={ui.label}>
            Email
            <input className={ui.input} type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        )}
        {(mode === 'signIn' || mode === 'signUp') && (
          <label className={ui.label}>
            Password
            <input className={ui.input} type="password" required minLength={6}
              autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        {mode === 'phone' && !confirmation && (
          <label className={ui.label}>
            Phone number
            <input className={ui.input} type="tel" autoComplete="tel" placeholder="+380501234567" required
              value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
        )}
        {confirmation && (
          <label className={ui.label}>
            Code from SMS
            <input className={ui.input} inputMode="numeric" autoComplete="one-time-code" required
              value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
        )}
        {confirmation && (
          <button type="button" className={`${ui.link} self-end text-sm`} onClick={() => switchMode('phone')}>
            Change number or resend
          </button>
        )}
        {mode === 'signIn' && (
          <button type="button" className={`${ui.link} self-end text-sm`} onClick={() => switchMode('reset')}>
            Forgot password?
          </button>
        )}
        {error && <p role="alert" className={ui.error}>{error}</p>}
        {notice && <p role="status" className={ui.notice}>{notice}</p>}
        <button className={ui.primary} disabled={pending}>
          {pending ? 'Please wait…' : submitLabel}
        </button>
      </form>

      {(mode === 'signIn' || mode === 'signUp') && (
        <div className={`${ui.stack} mt-5 border-t border-line pt-5`}>
          <button type="button" className={ui.secondary} disabled={pending}
            onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}>
            <b className="mr-1.5 text-rose">G</b> Continue with Google
          </button>
          <button type="button" className={ui.secondary} onClick={() => switchMode('phone')}>
            Continue with phone
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-muted">
        {mode === 'signIn' ? 'New to Dwitter?' : 'Have an account?'}{' '}
        <button type="button" className={ui.link}
          onClick={() => switchMode(mode === 'signIn' ? 'signUp' : 'signIn')}>
          {mode === 'signIn' ? 'Create account' : 'Sign in'}
        </button>
      </p>
      <div ref={captcha} />
    </>
  );
}
