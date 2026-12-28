import { RecaptchaVerifier } from 'firebase/auth';
import { auth } from '../lib/firebase';

export async function withRecaptcha<T>(container: HTMLElement, action: (verifier: RecaptchaVerifier) => Promise<T>) {
  const element = document.createElement('div');
  container.replaceChildren(element);
  const verifier = new RecaptchaVerifier(auth, element, { size: 'invisible' });
  try {
    return await action(verifier);
  } finally {
    verifier.clear();
  }
}
