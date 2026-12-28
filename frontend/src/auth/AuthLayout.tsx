import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh">
      <header className="border-b border-line px-5 py-4">
        <strong className="text-lg">Postline</strong>
      </header>
      <main className="mx-auto w-full max-w-96 px-5 py-12">{children}</main>
    </div>
  );
}
