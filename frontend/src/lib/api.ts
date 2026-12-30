import { auth } from './firebase';

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method,
    headers: {
      Authorization: `Bearer ${await auth.currentUser?.getIdToken()}`,
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
