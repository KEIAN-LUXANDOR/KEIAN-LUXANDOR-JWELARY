'use client';

import { useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Button from '@/components/admin/buttons/Button';
import Badge from '@/components/admin/common/Badge';
import Loading from '@/components/admin/common/Loading';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import { useToast } from '@/components/admin/providers/ToastProvider';
import MainMenuEditor from '@/components/admin/menus/MainMenuEditor';
import FooterEditor, { isValidFooterLink } from '@/components/admin/menus/FooterEditor';
import { NAV_MENUS } from '@/config/navigation';
import { FOOTER_COLUMNS } from '@/config/footer';
import { getMenu, resetMenu, saveMenu, type MenuKey } from '@/lib/api/admin/menus';
import { getSiteImages } from '@/lib/api/admin/siteImages';
import { withMenuPictures, type SiteImages } from '@/lib/shop/siteImages';
import { collectionService, type AdminCollection } from '@/lib/api/admin/collections';
import { errorText } from '@/lib/api/admin/errorText';
import { isSafeLink, linkGroups } from '@/lib/admin/menus/linkTargets';
import { slugify } from '@/lib/text';
import type { FooterColumn, NavMenu } from '@/lib/types/common';

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** Removes empty optional parts and gives every top menu a unique id (used by the website). */
function cleanMain(menus: NavMenu[]): NavMenu[] {
  const used = new Set<string>();
  return menus.map((m) => {
    let id = (slugify(m.label) || 'menu').slice(0, 40);
    for (let n = 2; used.has(id); n++) id = `${(slugify(m.label) || 'menu').slice(0, 36)}-${n}`;
    used.add(id);
    return {
      ...m,
      id,
      label: m.label.trim(),
      columns: m.columns.map((c) => ({ ...c, title: c.title.trim(), links: c.links.map((l) => ({ ...l, label: l.label.trim() })) })),
    };
  });
}

/** The first problem that stops saving, or '' when the menu can be saved. */
function mainProblem(menus: NavMenu[]): string {
  for (const m of menus) {
    if (!m.label.trim()) return 'Every top menu needs a name.';
    if (!isSafeLink(m.to)) return `Choose where “${m.label}” goes.`;
    for (const c of m.columns) for (const l of c.links) {
      if (!l.label.trim()) return `A link in “${m.label}” has no name.`;
      if (!isSafeLink(l.to)) return `Choose where “${l.label}” (in ${m.label}) goes.`;
    }
    if (m.explore && !isSafeLink(m.explore.to)) return `Choose where “${m.explore.label}” goes.`;
    if (m.feature && (!isSafeLink(m.feature.to) || (m.feature.image && !isSafeLink(m.feature.image)))) return `Check the picture card in “${m.label}”.`;
  }
  return '';
}
function footerProblem(columns: FooterColumn[]): string {
  for (const c of columns) {
    if (!c.title.trim()) return 'Every footer column needs a heading.';
    const bad = c.links.find((l) => !isValidFooterLink(l));
    if (bad) return `Check “${bad.label || 'a link without a name'}” in ${c.title}.`;
  }
  return '';
}

/** /admin/menus — the website's main menu and footer (backend AdminMenuController, /api/admin/menus). */
export default function MenusPage() {
  const toast = useToast();
  const [tab, setTab] = useState<MenuKey>('main');
  const [main, setMain] = useState<NavMenu[]>([]);
  const [footer, setFooter] = useState<FooterColumn[]>([]);
  const [saved, setSaved] = useState<Record<MenuKey, string | null>>({ main: null, footer: null });
  const [dirty, setDirty] = useState<Record<MenuKey, boolean>>({ main: false, footer: false });
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [pictures, setPictures] = useState<SiteImages>({}); // built-in menu: pictures from Admin → Pages → Header
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin → Pages → Footer opens /admin/menus?tab=footer
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tab') === 'footer') setTab('footer'); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([getMenu('main'), getMenu('footer'), collectionService.list().catch(() => []), getSiteImages().catch((): SiteImages => ({}))])
      .then(([m, f, cols, pictures]) => {
        if (!alive) return;
        setPictures(pictures);
        setMain(m ? m.items : clone(withMenuPictures(NAV_MENUS, pictures)));
        setFooter(f ? f.items : clone(FOOTER_COLUMNS));
        setSaved({ main: m?.updatedAt ?? null, footer: f?.updatedAt ?? null });
        setCollections(cols);
      })
      .catch((e) => alive && setLoadError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  // Leaving with unsaved changes asks first.
  useEffect(() => {
    if (!dirty.main && !dirty.footer) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const groups = useMemo(() => linkGroups(collections), [collections]);
  const problem = tab === 'main' ? mainProblem(main) : footerProblem(footer);

  const save = async () => {
    if (problem) return;
    setBusy(true);
    try {
      const updatedAt = tab === 'main' ? await saveMenu('main', cleanMain(main)) : await saveMenu('footer', footer);
      if (tab === 'main') setMain(cleanMain(main));
      setSaved((s) => ({ ...s, [tab]: updatedAt ?? new Date().toISOString() }));
      setDirty((d) => ({ ...d, [tab]: false }));
      toast(`${tab === 'main' ? 'Main menu' : 'Footer'} saved — the website shows it within a minute`);
    } catch (e) {
      toast(`Not saved: ${errorText(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    try {
      await resetMenu(tab);
      if (tab === 'main') setMain(clone(withMenuPictures(NAV_MENUS, pictures)));
      else setFooter(clone(FOOTER_COLUMNS));
      setSaved((s) => ({ ...s, [tab]: null }));
      setDirty((d) => ({ ...d, [tab]: false }));
      toast('Back to the built-in menu');
    } catch (e) {
      toast(`Not reset: ${errorText(e)}`);
    }
  };

  if (loading) return <Loading />;
  if (loadError) return <p className="field-error">Couldn’t load the menus: {loadError}</p>;

  return (
    <>
      <PageHeader
        title="Menus"
        description="The website’s top menu (also used on phones) and footer. Link any collection from Admin → Collections, a category, a page or an address."
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(true)} disabled={!saved[tab] && !dirty[tab]}>
              Use built-in menu
            </Button>
            <Button onClick={save} loading={busy} disabled={Boolean(problem) || !dirty[tab]}>
              Save {tab === 'main' ? 'main menu' : 'footer'}
            </Button>
          </>
        }
      />

      <div className="menu-tabs" role="tablist" aria-label="Menu">
        {(['main', 'footer'] as MenuKey[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`menu-tab ${tab === k ? 'is-active' : ''}`} onClick={() => setTab(k)}>
            {k === 'main' ? 'Main menu' : 'Footer'} {dirty[k] && <Badge tone="warning">Unsaved</Badge>}
          </button>
        ))}
        <span className="muted menu-tabs__status">
          {saved[tab] ? `Saved ${new Date(saved[tab]!).toLocaleString()}` : 'Not saved yet — the website shows the built-in menu below.'}
        </span>
      </div>

      {problem && dirty[tab] && <p className="alert alert--warning">{problem}</p>}

      {tab === 'main' ? (
        <MainMenuEditor
          menus={main}
          groups={groups}
          onChange={(m) => {
            setMain(m);
            setDirty((d) => ({ ...d, main: true }));
          }}
        />
      ) : (
        <FooterEditor
          columns={footer}
          groups={groups}
          onChange={(c) => {
            setFooter(c);
            setDirty((d) => ({ ...d, footer: true }));
          }}
        />
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Use the built-in menu?"
        message={`The saved ${tab === 'main' ? 'main menu' : 'footer'} will be deleted and the website will show its built-in one. This can’t be undone.`}
        confirmLabel="Use built-in menu"
        danger
        onClose={() => setConfirmReset(false)}
        onConfirm={reset}
      />
    </>
  );
}
