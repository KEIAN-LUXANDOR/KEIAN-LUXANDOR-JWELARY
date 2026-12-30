'use client';

import { useEffect, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex="0"]';

/**
 * Keyboard use of a pop-up: focus moves into it when it opens, Tab stays inside, and when it closes
 * focus goes back to the button that opened it. Pass the element that has role="dialog".
 */
export default function useDialogFocus(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useEffect(() => {
    const box = ref.current;
    if (!active || !box) return undefined;
    const before = document.activeElement as HTMLElement | null;
    const items = () => [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!box.contains(document.activeElement)) {
      if (!box.hasAttribute('tabindex')) box.tabIndex = -1;
      box.focus({ preventScroll: true });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const list = items();
      if (!list.length) return e.preventDefault();
      const first = list[0];
      const last = list[list.length - 1];
      const now = document.activeElement;
      const outside = !box.contains(now) || now === box;
      if (e.shiftKey ? now === first || outside : now === last || outside) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return undefined;
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (before && before !== document.body && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [ref, active]);
}
