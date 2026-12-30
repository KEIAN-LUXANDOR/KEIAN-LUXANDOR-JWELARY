'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/auth/useAuth';
import { isApiEnabled } from '@/lib/api/client';
import { loadJSON, saveJSON } from '@/lib/storage';

type Change<T> = (list: T[]) => T[];

/** Where a list is saved. `S` is the saved form (ids and choices only), `T` what the website shows. Must be a constant. */
export interface AccountList<T, S> {
  /** localStorage key that remembers whose list this browser holds. */
  syncKey: string;
  toSaved: (list: T[]) => S[];
  get: () => Promise<S[]>;
  save: (list: S[]) => Promise<S[]>;
  merge: (list: S[]) => Promise<S[]>;
  /** Saved form → what the website shows, with today's product details. Throws when the server can't be reached. */
  load: (saved: S[]) => Promise<T[]>;
}

/** Whose list this browser holds. owner null = nobody signed in; unsaved = a change hasn't reached the account yet. */
interface SyncState {
  owner: string | null;
  unsaved: boolean;
}

/**
 * Keeps a list (the bag, the wishlist) in the customer's account while they are signed in:
 * - signing in: pieces added before join the saved list;
 * - every change is saved a moment later, and other devices pick it up when their page is opened again;
 * - signing out: the list leaves this browser (it stays in the account).
 * If the server can't be reached the list keeps working in this browser and is saved at the next chance.
 * Returns `change` (use it for every change the customer makes) and `settled` (the account's list has been loaded).
 */
export default function useAccountList<T, S>(api: AccountList<T, S>, list: T[], setList: (update: T[] | Change<T>) => void, localReady: boolean) {
  const { customer, ready: authReady } = useAuth();
  const customerId = isApiEnabled ? customer?.id ?? null : null;
  const [settledFor, setSettledFor] = useState<string | null>(null);
  const [changes, setChanges] = useState(0); // counts changes, so the save below runs after each one
  const synced = useRef<string | null>(null); // customer whose list is loaded here
  const early = useRef<Change<T>[]>([]); // changes made while the account's list is still loading
  const latest = useRef(list);
  useEffect(() => {
    latest.current = list;
  }, [list]);
  const loadSync = useCallback(() => loadJSON<SyncState>(api.syncKey, { owner: null, unsaved: false }), [api]);
  const saveSync = useCallback((state: SyncState) => saveJSON(api.syncKey, state), [api]);

  // 1. Sign-in, sign-out and page load.
  useEffect(() => {
    if (!isApiEnabled || !localReady || !authReady) return undefined;
    const sync = loadSync();
    if (!customerId) {
      if (sync.owner) {
        setList([]);
        saveSync({ owner: null, unsaved: false });
      }
      synced.current = null;
      early.current = [];
      return undefined;
    }
    let cancelled = false;
    const mine = sync.owner === customerId;
    const local = latest.current;
    // When this browser's list is sent, it already contains the early changes.
    if (!mine || sync.unsaved) early.current = [];
    if (sync.owner && !mine) setList([]); // another customer's list: never show or mix it

    const load = async () => {
      if (mine) return sync.unsaved ? api.save(api.toSaved(local)) : api.get();
      return sync.owner ? api.get() : api.merge(api.toSaved(local));
    };
    load()
      .then(api.load)
      .then((items) => {
        if (cancelled) return;
        const extra = early.current;
        early.current = [];
        synced.current = customerId;
        setList(extra.reduce((c, fn) => fn(c), items));
        saveSync({ owner: customerId, unsaved: extra.length > 0 });
        if (extra.length) setChanges((n) => n + 1);
      })
      .catch(() => {
        // Not reachable: the list stays in this browser and is saved at the next visit.
        if (!cancelled && mine && early.current.length) saveSync({ owner: customerId, unsaved: true });
      })
      .finally(() => !cancelled && setSettledFor(customerId));
    return () => {
      cancelled = true;
    };
  }, [localReady, authReady, customerId, setList, api, loadSync, saveSync]);

  // 2. Save shortly after a change.
  useEffect(() => {
    if (!changes || !customerId) return undefined;
    const timer = window.setTimeout(() => {
      if (synced.current !== customerId) return;
      const sent = latest.current;
      api
        .save(api.toSaved(sent))
        .then(() => latest.current === sent && loadSync().owner === customerId && saveSync({ owner: customerId, unsaved: false }))
        .catch(() => {}); // stays marked as unsaved
    }, 300);
    return () => window.clearTimeout(timer);
  }, [changes, customerId, api, loadSync, saveSync]);

  // 3. Coming back to this page: pick up changes made on another device or tab.
  useEffect(() => {
    if (!customerId) return undefined;
    const refresh = async () => {
      if (document.visibilityState !== 'visible' || synced.current !== customerId || loadSync().unsaved) return;
      const before = latest.current;
      try {
        const lines = await api.get();
        if (JSON.stringify(lines) === JSON.stringify(api.toSaved(before))) return;
        const items = await api.load(lines);
        if (latest.current === before && synced.current === customerId) setList(items);
      } catch {
        /* try again next time */
      }
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [customerId, setList, api, loadSync]);

  const change = useCallback(
    (fn: Change<T>) => {
      setList(fn);
      if (synced.current) {
        saveSync({ owner: synced.current, unsaved: true });
        setChanges((n) => n + 1);
      } else {
        early.current.push(fn);
      }
    },
    [setList, saveSync],
  );

  return { change, settled: !isApiEnabled || (authReady && (!customerId || settledFor === customerId)) };
}
