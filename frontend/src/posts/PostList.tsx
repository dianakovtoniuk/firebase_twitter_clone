import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ui } from '../auth/ui';
import { PostCard } from './PostCard';
import type { Page, Post } from './types';

// Give it a new key to start again from the first page
export function PostList({ path, uid }: { path: string; uid: string }) {
  const [items, setItems] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  const fetchPage = useCallback(
    (after: string | null) =>
      api<Page>(after ? `${path}${path.includes('?') ? '&' : '?'}cursor=${after}` : path),
    [path],
  );

  useEffect(() => {
    let ignore = false;
    fetchPage(null).then(
      (page) => {
        if (ignore) return;
        setItems(page.items);
        setCursor(page.nextCursor);
        setState('ready');
      },
      () => !ignore && setState('error'),
    );
    return () => {
      ignore = true;
    };
  }, [fetchPage]);

  async function loadMore() {
    setState('loading');
    try {
      const page = await fetchPage(cursor);
      setItems((old) => [...old, ...page.items]);
      setCursor(page.nextCursor);
      setState('ready');
    } catch {
      setState('error');
    }
  }

  return (
    <div className={ui.stack}>
      {items.map((post) => (
        <PostCard key={post.id} post={post} uid={uid}
          onChanged={(next) => setItems((old) => next
            ? old.map((p) => (p.id === post.id ? { ...p, ...next } : p))
            : old.filter((p) => p.id !== post.id))} />
      ))}
      {state === 'loading' && <p className={ui.notice}>Loading…</p>}
      {state === 'error' && <p role="alert" className={ui.error}>Could not load posts. Reload the page.</p>}
      {state === 'ready' && !items.length && <p className={ui.notice}>No posts yet.</p>}
      {state === 'ready' && cursor && <button className={ui.secondary} onClick={loadMore}>Load more</button>}
    </div>
  );
}
