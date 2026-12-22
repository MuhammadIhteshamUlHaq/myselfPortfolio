import { createContext, useCallback, useContext, useState } from 'react';

/** Lets a form wait for uploads before saving. */
export const BusyContext = createContext((promise) => promise);
export const useBusy = () => useContext(BusyContext);

export function useBusyTracker() {
  const [count, setCount] = useState(0);
  const track = useCallback((promise) => {
    setCount((c) => c + 1);
    return promise.finally(() => setCount((c) => c - 1));
  }, []);
  return [count > 0, track];
}
