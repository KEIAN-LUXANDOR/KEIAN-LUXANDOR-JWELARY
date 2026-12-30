'use client';

import { useEffect, useState } from 'react';
import { countNewInquiries } from '@/lib/api/admin/inquiries';

const CHANGED = 'kl-inbox-changed';
/** Call after changing a message, so the number in the menu follows. */
export const inboxChanged = () => window.dispatchEvent(new Event(CHANGED));

/** How many messages are still "New": asked on every page change, after a change in the inbox, and every two minutes. */
export default function useNewInquiries(enabled: boolean, pathname: string): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const load = () =>
      countNewInquiries()
        .then((n) => alive && setCount(n))
        .catch(() => {});
    void load();
    const timer = window.setInterval(load, 120_000);
    window.addEventListener(CHANGED, load);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener(CHANGED, load);
    };
  }, [enabled, pathname]);
  return count;
}
