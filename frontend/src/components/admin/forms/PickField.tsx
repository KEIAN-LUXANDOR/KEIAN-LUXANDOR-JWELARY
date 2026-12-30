'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Icon from '@/components/admin/common/Icon';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  choices: string[];
  hint?: string;
}

/** Text box with a list of usual values: pick one, or type your own. */
export default function PickField({ id, label, value, onChange, choices, hint }: Props) {
  const [open, setOpen] = useState(false);
  /** After typing, the list shows only what matches; when just opened it shows everything. */
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLUListElement>(null);

  const q = value.trim().toLowerCase();
  const shown = typing && q ? choices.filter((c) => c.toLowerCase().includes(q)) : choices;
  const visible = open && shown.length > 0;

  useEffect(() => {
    if (visible) list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [visible, active]);

  const show = () => {
    if (open) return;
    setTyping(false);
    setActive(choices.findIndex((c) => c.toLowerCase() === q));
    setOpen(true);
  };
  const pick = (c: string) => {
    onChange(c);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!visible) show();
      else setActive((i) => Math.min(shown.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter') {
      e.preventDefault(); // choose (or keep the typed text); never save the whole form from here
      if (visible && shown[active]) pick(shown[active]);
      else setOpen(false);
    } else if (e.key === 'Escape' && visible) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <div className="pick">
        <input
          id={id}
          className="input"
          role="combobox"
          aria-expanded={visible}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={visible && shown[active] ? `${id}-o${active}` : undefined}
          autoComplete="off"
          placeholder="Choose or type"
          value={value}
          onClick={show}
          onChange={(e) => {
            onChange(e.target.value);
            setTyping(true);
            setActive(-1);
            setOpen(true);
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />
        <Icon name="chevronDown" size={16} />
        {visible && (
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="pick__list">
            {shown.map((c, i) => (
              <li
                key={c}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={c.toLowerCase() === q}
                data-active={i === active}
                onMouseDown={(e) => e.preventDefault()} // keep the box focused until the click is done
                onMouseMove={() => setActive(i)}
                onClick={() => pick(c)}
              >
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
