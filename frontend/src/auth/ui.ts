const button = 'w-full rounded-md px-4 py-2.5 font-semibold hover:brightness-95 disabled:cursor-wait disabled:opacity-60';

export const ui = {
  title: 'mb-6 text-2xl font-semibold',
  stack: 'flex flex-col gap-3',
  label: 'grid gap-1.5 text-sm font-medium',
  input: 'rounded-md border border-line bg-field px-3 py-2.5 text-base font-normal',
  primary: `${button} bg-accent text-on-accent`,
  danger: `${button} bg-danger text-on-accent`,
  secondary: `${button} border border-line bg-field`,
  link: 'font-medium text-accent underline underline-offset-2',
  error: 'text-sm font-medium text-danger',
  notice: 'text-sm text-muted',
};
