'use client';

import { useEffect, useState } from 'react';
import { COLLECTION_TAG_GROUPS, type TagGroup } from '@/lib/admin/products/collectionTags';
import { collectionService } from '@/lib/api/admin/collections';

/** Pick website menu collections for a product: click a name to add or remove its tag. */
export default function CollectionTagPicker({ values, onChange }: { values: string[]; onChange: (values: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<TagGroup[]>(COLLECTION_TAG_GROUPS);

  // Collections made in Admin → Collections come first.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    collectionService
      .list()
      .then((list) => {
        if (!alive || !list.length) return;
        const mine = new Set(list.map((c) => c.slug));
        setGroups([
          { menu: 'Collections (Admin → Collections)', tags: list.map((c) => ({ tag: c.slug, title: c.name })) },
          ...COLLECTION_TAG_GROUPS.map((g) => ({ ...g, tags: g.tags.filter((t) => !mine.has(t.tag)) })).filter((g) => g.tags.length),
        ]);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [open]);
  const has = (tag: string) => values.some((v) => v.toLowerCase() === tag);
  const toggle = (tag: string) => onChange(has(tag) ? values.filter((v) => v.toLowerCase() !== tag) : [...values, tag]);

  return (
    <div className="field field--full tag-picker">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? 'Hide website collections' : 'Choose from website collections'}
      </button>
      {open && (
        <div className="tag-picker__groups">
          <p className="field__hint">
            Each name is a page in the website menu. A tagged product appears on that page.
          </p>
          {groups.map((group) => (
            <div key={group.menu} className="tag-picker__group">
              <p className="tag-picker__menu">{group.menu}</p>
              <div className="tag-picker__tags">
                {group.tags.map(({ tag, title }) => (
                  <button key={tag} type="button" className={`chip chip--pick ${has(tag) ? 'is-on' : ''}`} aria-pressed={has(tag)} onClick={() => toggle(tag)} title={tag}>
                    {title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
