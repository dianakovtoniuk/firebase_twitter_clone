import { FirebaseError } from 'firebase/app';

const messages: Record<string, string> = {
  'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'Enter a valid email.',
  'auth/weak-password': 'Use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/invalid-phone-number': 'Use the international format, like +380501234567.',
  'auth/invalid-verification-code': 'That code is incorrect.',
  'auth/user-mismatch': 'Choose the same account you are signed in with.',
  'auth/user-disabled': 'This account is disabled.',
  'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
};

export function errorMessage(error: unknown) {
  const code = error instanceof FirebaseError ? error.code : '';
  if (code === 'auth/popup-closed-by-user') return '';
  return messages[code] ?? 'Something went wrong. Try again.';
}
