'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRegion } from '@/components/providers/RegionContext';
import Icon from '@/components/ui/Icon';
import useEscapeKey from '@/lib/hooks/useEscapeKey';
import { LANGUAGES, REGION_GROUPS, type Language } from '@/lib/i18n/languages';
import './RegionPicker.css';

/** The two lists: language and shopping region. */
function RegionFields() {
  const { language, setLanguage, region, setRegion } = useRegion();
  const id = useId();
  // Country names in the chosen language, from the browser itself.
  const names = new Intl.DisplayNames([language], { type: 'region' });
  return (
    <>
      <div className="field">
        <label htmlFor={`${id}-l`}>Language</label>
        <select id={`${id}-l`} className="input" translate="no" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>{l.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-r`}>Shopping region · Prices in USD</label>
        <select id={`${id}-r`} className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
          {REGION_GROUPS.map((g) => (
            <optgroup key={g.label} label={g.codes.length === 1 ? names.of(g.codes[0]) : g.label}>
              {g.codes.map((c) => (
                <option key={c} value={c} translate="no">{`${names.of(c)} · USD`}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
    </>
  );
}

/** Header button "EN · USD" with language and shopping region. */
export default function RegionPicker() {
  const { language, region } = useRegion();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEscapeKey(() => {
    setOpen(false);
    button.current?.focus();
  }, open);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e: Event) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);

  return (
    <div className="region" ref={box}>
      <button ref={button} type="button" className="region__btn" aria-expanded={open} aria-label="Language and shopping region" onClick={() => setOpen(!open)}>
        <Icon name="globe" size={17} />
        <span translate="no">{language.slice(0, 2).toUpperCase()} · USD{region === 'US' ? '' : ` · ${region}`}</span>
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={14} />
      </button>
      {open && (
        <div className="region__panel">
          <RegionFields />
        </div>
      )}
    </div>
  );
}

/** The same lists, for the phone menu. */
export function RegionPanel() {
  return (
    <div className="region__inline">
      <RegionFields />
    </div>
  );
}
