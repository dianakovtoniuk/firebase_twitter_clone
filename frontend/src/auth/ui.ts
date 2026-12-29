// Class sets shared by the auth screens
const button = 'w-full rounded-full p-3 font-bold hover:brightness-95 disabled:cursor-wait disabled:opacity-60';

export const ui = {
  title: 'mb-6 font-display text-2xl font-semibold',
  stack: 'flex flex-col gap-3.5',
  label: 'grid gap-1 text-sm font-semibold',
  input: 'rounded-xl border border-line bg-field px-3.5 py-3 text-base font-normal',
  primary: `${button} bg-rose text-white`,
  secondary: `${button} border border-line bg-field`,
  link: 'font-bold text-rose',
  error: 'text-sm font-semibold text-rose',
  notice: 'text-sm font-semibold text-muted',
};
