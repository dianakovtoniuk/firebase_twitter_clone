import { useState, type SubmitEvent } from 'react';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { auth } from '../lib/firebase';

const errors: Record<string, string> = {
  'auth/email-already-in-use': 'This email is already registered.',
  'auth/invalid-email': 'Enter a valid email.',
  'auth/weak-password': 'Password must be at least 6 characters.',
};

export function SignUpForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPending(true);

    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(user);
    } catch (e) {
      const code = e instanceof FirebaseError ? e.code : '';
      setError(errors[code] ?? 'Something went wrong. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <input type="email" placeholder="Email" required
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" required minLength={6}
        value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button disabled={pending}>{pending ? 'Creating...' : 'Sign up'}</button>
    </form>
  );
}
