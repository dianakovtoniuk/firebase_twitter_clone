import { getAuth } from 'firebase-admin/auth';

export type Author = { uid: string; name: string; photoURL: string | null };

// Public data only: never expose emails or phone numbers
export async function findAuthors(ids: string[]) {
  const unique = [...new Set(ids)];
  const { users } = await getAuth().getUsers(unique.map((uid) => ({ uid })));
  return new Map<string, Author>(
    users.map((u) => [u.uid, { uid: u.uid, name: u.displayName || 'Dwitter user', photoURL: u.photoURL ?? null }]),
  );
}
