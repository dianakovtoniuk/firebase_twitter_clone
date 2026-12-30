import type { ReactNode } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './lib/firebase';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="flex items-center gap-5 bg-[#3b0a24] px-5 py-4 font-bold text-[#fff0f5]">
        <a href="#/" className="mr-auto font-display text-xl text-[#ff8fbc]">Dwitter</a>
        <a href="#/me">My profile</a>
        <button onClick={() => signOut(auth)}>Log out</button>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8">{children}</main>
    </>
  );
}
