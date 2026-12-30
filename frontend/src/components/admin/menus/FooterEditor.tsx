'use client';

import Button from '@/components/admin/buttons/Button';
import type { FooterColumn, FooterLink } from '@/lib/types/common';
import { isSafeLink, type LinkGroup } from '@/lib/admin/menus/linkTargets';
import { LinkPicker, RowButtons, moveItem, removeItem, replaceItem } from './MenuFields';

type Kind = 'page' | 'contact' | 'chat' | 'appointment';
const kindOf = (l: FooterLink): Kind => (l.action === 'chat' ? 'chat' : l.action === 'appointment' ? 'appointment' : l.href ? 'contact' : 'page');
const CONTACT = /^(tel:\+?[0-9 ()-]{3,30}|mailto:[^\s"<>\\]{3,200})$/;
export const isValidFooterLink = (l: FooterLink): boolean =>
  Boolean(l.label.trim()) && (l.action ? true : l.href ? CONTACT.test(l.href) || isSafeLink(l.href) : isSafeLink(l.to ?? ''));

function FooterLinkRow({ id, link, index, count, groups, onChange, onMove, onRemove }: { id: string; link: FooterLink; index: number; count: number; groups: LinkGroup[]; onChange: (l: FooterLink) => void; onMove: (to: number) => void; onRemove: () => void }) {
  const kind = kindOf(link);
  const setKind = (k: Kind) => {
    const base = { label: link.label, icon: link.icon };
    if (k === 'page') onChange({ ...base, to: link.to ?? '' });
    else if (k === 'contact') onChange({ ...base, href: link.href ?? '' });
    else onChange({ ...base, action: k });
  };
  const contactBad = kind === 'contact' && !(CONTACT.test(link.href ?? '') || isSafeLink(link.href ?? ''));
  return (
    <li className="menu-row">
      <div className="field">
        <label htmlFor={`${id}-label`} className="field__label">
          Link name
        </label>
        <input id={`${id}-label`} className="input" value={link.label} maxLength={80} onChange={(e) => onChange({ ...link, label: e.target.value })} />
        {!link.label.trim() && <p className="field-error">Enter a name</p>}
      </div>
      <div className="field">
        <label htmlFor={`${id}-kind`} className="field__label">
          Type
        </label>
        <select id={`${id}-kind`} className="input" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
          <option value="page">Opens a page</option>
          <option value="contact">Phone, email or web address</option>
          <option value="chat">Opens live chat (hidden until chat is connected)</option>
          <option value="appointment">Opens “Book an appointment”</option>
        </select>
      </div>
      {kind === 'page' && <LinkPicker id={`${id}-to`} label="Opens" value={link.to ?? ''} groups={groups} onChange={(to) => onChange({ ...link, to })} />}
      {kind === 'contact' && (
        <div className="field">
          <label htmlFor={`${id}-href`} className="field__label">
            Address
          </label>
          <input id={`${id}-href`} className="input" value={link.href ?? ''} placeholder="tel:+12125550100 · mailto:hello@… · https://…" onChange={(e) => onChange({ ...link, href: e.target.value.trim() })} />
          {contactBad && <p className="field-error">Start with tel:, mailto: or https://</p>}
        </div>
      )}
      <RowButtons index={index} count={count} name={link.label || 'link'} onMove={onMove} onRemove={onRemove} />
    </li>
  );
}

/** Footer: columns → links. */
export default function FooterEditor({ columns, groups, onChange }: { columns: FooterColumn[]; groups: LinkGroup[]; onChange: (c: FooterColumn[]) => void }) {
  return (
    <div className="menu-editor">
      {columns.map((col, ci) => {
        const setLinks = (links: FooterLink[]) => onChange(replaceItem(columns, ci, { ...col, links }));
        return (
          <details key={ci} className="menu-card">
            <summary className="menu-card__summary">
              <span className="menu-card__name">{col.title || 'New column'}</span>
              <span className="muted">{col.links.length} links</span>
              <RowButtons index={ci} count={columns.length} name={col.title || 'column'} onMove={(to) => onChange(moveItem(columns, ci, to))} onRemove={() => onChange(removeItem(columns, ci))} />
            </summary>
            <div className="menu-card__body">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor={`f${ci}-title`} className="field__label">
                    Column heading
                  </label>
                  <input id={`f${ci}-title`} className="input" value={col.title} maxLength={60} onChange={(e) => onChange(replaceItem(columns, ci, { ...col, title: e.target.value }))} />
                  {!col.title.trim() && <p className="field-error">Enter a heading</p>}
                </div>
              </div>
              <ul className="menu-rows">
                {col.links.map((link, i) => (
                  <FooterLinkRow
                    key={i}
                    id={`f${ci}-l${i}`}
                    link={link}
                    index={i}
                    count={col.links.length}
                    groups={groups}
                    onChange={(l) => setLinks(replaceItem(col.links, i, l))}
                    onMove={(to) => setLinks(moveItem(col.links, i, to))}
                    onRemove={() => setLinks(removeItem(col.links, i))}
                  />
                ))}
              </ul>
              <Button variant="ghost" size="sm" icon="plus" onClick={() => setLinks([...col.links, { label: '', to: '' }])}>
                Add link
              </Button>
            </div>
          </details>
        );
      })}
      <Button variant="secondary" icon="plus" disabled={columns.length >= 8} onClick={() => onChange([...columns, { title: '', links: [{ label: '', to: '' }] }])}>
        Add footer column
      </Button>
    </div>
  );
}
