'use client';

import Button from '@/components/admin/buttons/Button';
import type { MenuColumn, NavLinkItem, NavMenu, Tone } from '@/lib/types/common';
import type { LinkGroup } from '@/lib/admin/menus/linkTargets';
import PhotoField from '@/components/admin/forms/PhotoField';
import { LinkPicker, RowButtons, moveItem, removeItem, replaceItem } from './MenuFields';

const TONES: { value: Tone; label: string }[] = [
  { value: 'cream', label: 'Cream' },
  { value: 'gold', label: 'Gold' },
  { value: 'rose', label: 'Rose' },
  { value: 'silver', label: 'Silver' },
  { value: 'blush', label: 'Blush' },
];

function TextInput({ id, label, value, onChange, max = 80, required = false, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; max?: number; required?: boolean; placeholder?: string }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <input id={id} className="input" value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={required && !value.trim()} />
      {required && !value.trim() && <p className="field-error">Enter a name</p>}
    </div>
  );
}

function LinkRow({ id, link, index, count, groups, onChange, onMove, onRemove }: { id: string; link: NavLinkItem; index: number; count: number; groups: LinkGroup[]; onChange: (l: NavLinkItem) => void; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <li className="menu-row">
      <TextInput id={`${id}-label`} label="Link name" value={link.label} required onChange={(label) => onChange({ ...link, label })} />
      <LinkPicker id={`${id}-to`} label="Opens" value={link.to} groups={groups} onChange={(to) => onChange({ ...link, to })} />
      <label className="menu-row__check">
        <input type="checkbox" checked={Boolean(link.strong)} onChange={(e) => onChange({ ...link, strong: e.target.checked || undefined })} /> Bold
      </label>
      <RowButtons index={index} count={count} name={link.label || 'link'} onMove={onMove} onRemove={onRemove} />
    </li>
  );
}

function ColumnEditor({ id, column, index, count, groups, onChange, onMove, onRemove }: { id: string; column: MenuColumn; index: number; count: number; groups: LinkGroup[]; onChange: (c: MenuColumn) => void; onMove: (to: number) => void; onRemove: () => void }) {
  const setLinks = (links: NavLinkItem[]) => onChange({ ...column, links });
  return (
    <div className="menu-column">
      <div className="menu-column__head">
        <TextInput id={`${id}-title`} label="Column heading" value={column.title} max={60} onChange={(title) => onChange({ ...column, title })} />
        <RowButtons index={index} count={count} name={`column ${column.title || index + 1}`} onMove={onMove} onRemove={onRemove} />
      </div>
      <ul className="menu-rows">
        {column.links.map((link, i) => (
          <LinkRow
            key={i}
            id={`${id}-l${i}`}
            link={link}
            index={i}
            count={column.links.length}
            groups={groups}
            onChange={(l) => setLinks(replaceItem(column.links, i, l))}
            onMove={(to) => setLinks(moveItem(column.links, i, to))}
            onRemove={() => setLinks(removeItem(column.links, i))}
          />
        ))}
      </ul>
      <Button variant="ghost" size="sm" icon="plus" onClick={() => setLinks([...column.links, { label: '', to: '' }])}>
        Add link
      </Button>
    </div>
  );
}

function MenuCard({ menu, index, count, groups, onChange, onMove, onRemove }: { menu: NavMenu; index: number; count: number; groups: LinkGroup[]; onChange: (m: NavMenu) => void; onMove: (to: number) => void; onRemove: () => void }) {
  const id = `m${index}`;
  const setColumns = (columns: MenuColumn[]) => onChange({ ...menu, columns });
  const linkCount = menu.columns.reduce((n, c) => n + c.links.length, 0);
  const feature = menu.feature;
  return (
    <details className="menu-card">
      <summary className="menu-card__summary">
        <span className="menu-card__name">{menu.label || 'New menu'}</span>
        <span className="muted">
          {menu.columns.length} columns · {linkCount} links
        </span>
        <RowButtons index={index} count={count} name={menu.label || 'menu'} onMove={onMove} onRemove={onRemove} />
      </summary>
      <div className="menu-card__body">
        <div className="form-grid">
          <TextInput id={`${id}-label`} label="Menu name (top bar)" value={menu.label} max={40} required onChange={(label) => onChange({ ...menu, label })} />
          <LinkPicker id={`${id}-to`} label="Clicking the name opens" value={menu.to} groups={groups} onChange={(to) => onChange({ ...menu, to })} />
        </div>

        <div className="menu-columns">
          {menu.columns.map((col, i) => (
            <ColumnEditor
              key={i}
              id={`${id}-c${i}`}
              column={col}
              index={i}
              count={menu.columns.length}
              groups={groups}
              onChange={(c) => setColumns(replaceItem(menu.columns, i, c))}
              onMove={(to) => setColumns(moveItem(menu.columns, i, to))}
              onRemove={() => setColumns(removeItem(menu.columns, i))}
            />
          ))}
        </div>
        <Button variant="secondary" size="sm" icon="plus" onClick={() => setColumns([...menu.columns, { title: '', links: [{ label: '', to: '' }] }])}>
          Add column
        </Button>

        <details className="menu-more">
          <summary>More: intro text, “Explore all” link, picture card</summary>
          <div className="form-grid">
            <TextInput
              id={`${id}-intro-t`}
              label="Intro heading (optional)"
              value={menu.intro?.title ?? ''}
              onChange={(title) => onChange({ ...menu, intro: title || menu.intro?.text ? { title, text: menu.intro?.text ?? '' } : undefined })}
            />
            <TextInput
              id={`${id}-intro-x`}
              label="Intro text"
              max={240}
              value={menu.intro?.text ?? ''}
              onChange={(text) => onChange({ ...menu, intro: text || menu.intro?.title ? { title: menu.intro?.title ?? '', text } : undefined })}
            />
            <TextInput
              id={`${id}-ex-l`}
              label="“Explore all” link text (optional)"
              max={60}
              value={menu.explore?.label ?? ''}
              onChange={(label) => onChange({ ...menu, explore: label ? { label, to: menu.explore?.to || menu.to } : undefined })}
            />
            {menu.explore && <LinkPicker id={`${id}-ex-to`} label="“Explore all” opens" value={menu.explore.to} groups={groups} onChange={(to) => onChange({ ...menu, explore: { label: menu.explore?.label ?? '', to } })} />}
            <TextInput
              id={`${id}-f-t`}
              label="Picture card heading (optional)"
              value={feature?.title ?? ''}
              onChange={(title) =>
                onChange({ ...menu, feature: title ? { title, cta: feature?.cta ?? 'Shop Now', to: feature?.to || menu.to, tone: feature?.tone ?? 'cream', image: feature?.image } : undefined })
              }
            />
            {feature && (
              <>
                <TextInput id={`${id}-f-c`} label="Picture card button" max={40} value={feature.cta} onChange={(cta) => onChange({ ...menu, feature: { ...feature, cta } })} />
                <LinkPicker id={`${id}-f-to`} label="Picture card opens" value={feature.to} groups={groups} onChange={(to) => onChange({ ...menu, feature: { ...feature, to } })} />
                <PhotoField
                  id={`${id}-f-img`}
                  label="Picture (optional)"
                  value={feature.image ?? ''}
                  onChange={(image) => onChange({ ...menu, feature: { ...feature, image: image || undefined } })}
                />
                <div className="field">
                  <label htmlFor={`${id}-f-tone`} className="field__label">
                    Background while there is no picture
                  </label>
                  <select id={`${id}-f-tone`} className="input" value={feature.tone} onChange={(e) => onChange({ ...menu, feature: { ...feature, tone: e.target.value as Tone } })}>
                    {TONES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        </details>
      </div>
    </details>
  );
}

/** Main menu: top menus → columns → links. */
export default function MainMenuEditor({ menus, groups, onChange }: { menus: NavMenu[]; groups: LinkGroup[]; onChange: (m: NavMenu[]) => void }) {
  return (
    <div className="menu-editor">
      {menus.map((menu, i) => (
        <MenuCard
          key={i}
          menu={menu}
          index={i}
          count={menus.length}
          groups={groups}
          onChange={(m) => onChange(replaceItem(menus, i, m))}
          onMove={(to) => onChange(moveItem(menus, i, to))}
          onRemove={() => onChange(removeItem(menus, i))}
        />
      ))}
      <Button variant="secondary" icon="plus" disabled={menus.length >= 12} onClick={() => onChange([...menus, { id: '', label: '', to: '/shop', columns: [{ title: '', links: [{ label: '', to: '' }] }] }])}>
        Add top menu
      </Button>
    </div>
  );
}
