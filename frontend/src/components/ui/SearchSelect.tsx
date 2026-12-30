'use client';

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import Icon from '@/components/ui/Icon';
import { exactChoice, searchChoices, type Choice } from '@/lib/countries';

interface Props {
  id: string;
  label: string;
  choices: Choice[];
  /** Saved value of the chosen item, or ''. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  full?: boolean;
  autoComplete?: string;
}

/** A list you can type in to search. Only an item from the list can be chosen. */
export default function SearchSelect({ id, label, choices, value, onChange, error, full, autoComplete }: Props) {
  const [open, setOpen] = useState(false);
  /** What is being typed; null = not typing, show the chosen name. */
  const [text, setText] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const chosen = choices.find((c) => c.value === value);
  const found = text === null ? choices : searchChoices(choices, text);

  useEffect(() => {
    if (open) list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    if (open) return;
    setActive(Math.max(0, choices.findIndex((c) => c.value === value)));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setText(null);
  };
  const pick = (c: Choice) => {
    if (c.value !== value) onChange(c.value);
    close();
  };

  const onType = (e: ChangeEvent<HTMLInputElement>) => {
    let next = e.target.value;
    // Typing right behind the chosen name starts a new search instead of adding to it.
    if (text === null && chosen && next.length > chosen.name.length && next.startsWith(chosen.name)) next = next.slice(chosen.name.length);
    // The browser's address autofill writes the whole name at once, without the list being open.
    const exact = exactChoice(choices, next);
    if (exact && document.activeElement !== e.target) {
      pick(exact);
      return;
    }
    setText(next);
    setActive(0);
    setOpen(true);
  };

  const onBlur = () => {
    const exact = text === null ? undefined : exactChoice(choices, text);
    if (exact) pick(exact);
    else close();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) show();
      else setActive((i) => Math.min(found.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault(); // choose, don't send the form
      if (found[active]) pick(found[active]);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      close();
    }
  };

  return (
    <div className={`field search-select ${full ? 'field--full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="search-select__box">
        <input
          id={id}
          className="input"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && found[active] ? `${id}-o${active}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete={autoComplete}
          spellCheck={false}
          value={text ?? chosen?.name ?? ''}
          placeholder={open ? 'Type to search' : 'Select'}
          onFocus={(e) => e.target.select()}
          onClick={(e) => {
            // Mark the chosen name, so typing replaces it.
            if (text === null) e.currentTarget.select();
            show();
          }}
          onChange={onType}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
        />
        <Icon name="chevronDown" size={16} />
        {open && (
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="search-select__list">
            {found.map((c, i) => (
              <li
                key={c.value}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={c.value === value}
                data-active={i === active}
                onMouseDown={(e) => e.preventDefault()} // keep the field focused until the click is done
                onMouseMove={() => setActive(i)}
                onClick={() => pick(c)}
              >
                {c.name}
              </li>
            ))}
            {found.length === 0 && <li className="search-select__none">Not found in the list</li>}
          </ul>
        )}
      </div>
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
