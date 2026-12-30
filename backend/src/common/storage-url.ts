// Returns the Storage object path of a download URL from our project, or null for any other URL
export function storagePath(value: unknown) {
  const url = typeof value === 'string' ? URL.parse(value) : null;
  const trusted =
    url?.origin === 'https://firebasestorage.googleapis.com' ||
    (process.env.FUNCTIONS_EMULATOR === 'true' && url?.origin === 'http://127.0.0.1:9199');
  const encoded = trusted ? url!.pathname.split('/o/')[1] : undefined;
  return encoded ? decodeURIComponent(encoded) : null;
}
