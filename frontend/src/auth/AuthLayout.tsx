import type { ReactNode } from 'react';

const bubble = 'max-w-88 rounded-3xl px-5 py-4 font-semibold max-md:hidden';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] md:grid-cols-[1.1fr_1fr] md:grid-rows-none">
      <section className="flex flex-col justify-center gap-5 bg-[#3b0a24] p-5 text-[#fff0f5] md:p-16">
        <strong className="font-display text-xl text-[#ff8fbc]">Dwitter</strong>
        <h2 className="my-4 max-w-[13ch] font-display text-[clamp(1.8rem,3.4vw,3rem)] leading-tight font-semibold max-md:hidden">
          Say it while it’s still on your mind.
        </h2>
        <div className={`${bubble} rounded-bl-sm bg-[#fff0f5] text-[#3b0a24]`}>
          Shipped my first Firebase function today
          <span className="mt-1.5 block text-sm text-[#d6246e]">128 likes</span>
        </div>
        <div className={`${bubble} self-end rounded-br-sm bg-[#d6246e] text-white`}>
          Congrats! How long did the cold start take?
          <span className="mt-1.5 block text-sm text-[#ffd6e6]">14 likes</span>
        </div>
      </section>
      <section className="grid place-items-center px-5 py-8">
        <div className="w-full max-w-88">{children}</div>
      </section>
    </main>
  );
}
