import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

// Tiny hash router: "#/me" -> "/me"
export const useRoute = () => useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || '/');
