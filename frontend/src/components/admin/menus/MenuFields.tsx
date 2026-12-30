'use client';

import { useState } from 'react';
import IconButton from '@/components/admin/buttons/IconButton';
import { isSafeLink, type LinkGroup } from '@/lib/admin/menus/linkTargets';

/** Pick what a link opens: a collection, category page, website page — or type any address. */
export function LinkPicker({ id, label, value, onChange, groups, required = true }: { id: string; label: string; value: string; onChange: (v: string) => void; groups: LinkGroup[]; required?: boolean }) {
  const known = groups.some((g) => g.targets.some((t) => t.value === value));
  const [custom, setCustom] = useState(Boolean(value) && !known);
  const invalid = (required || value) && !isSafeLink(value);
  return (
    <div className="field menu-link">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <select
        id={id}
        className="input"
        value={custom ? '__custom' : known ? value : ''}
        onChange={(e) => {
          if (e.target.value === '__custom') setCustom(true);
          else {
            setCustom(false);
            onChange(e.target.value);
          }
        }}
      >
        <option value="" disabled>
          Choose a page…
        </option>
        {groups.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.targets.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </optgroup>
        ))}
        <option value="__custom">Other address…</option>
      </select>
      {custom && <input className="input" value={value} placeholder="/about#craft or https://…" aria-label={`${label}: address`} onChange={(e) => onChange(e.target.value.trim())} />}
      {invalid && <p className="field-error">{value ? 'Use an address that starts with / or https://' : 'Choose where this link goes'}</p>}
    </div>
  );
}

/** Up / down / remove buttons for one entry in a list. */
export function RowButtons({ index, count, name, onMove, onRemove }: { index: number; count: number; name: string; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <span className="row-actions menu-row__buttons">
      <IconButton icon="arrowUp" label={`Move ${name} up`} disabled={index === 0} onClick={() => onMove(index - 1)} />
      <IconButton icon="arrowDown" label={`Move ${name} down`} disabled={index === count - 1} onClick={() => onMove(index + 1)} />
      <IconButton icon="trash" label={`Remove ${name}`} tone="danger" onClick={onRemove} />
    </span>
  );
}

// ---- list helpers ----
export const moveItem = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};
export const replaceItem = <T,>(list: T[], index: number, item: T): T[] => list.map((x, i) => (i === index ? item : x));
export const removeItem = <T,>(list: T[], index: number): T[] => list.filter((_, i) => i !== index);
