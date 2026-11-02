'use client';
import { useSyncExternalStore } from 'react';
const subscribe = () => () => {};
// Ovládací prvek se zpřístupní teprve po připojení klientských handlerů.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
