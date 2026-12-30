'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Card from '@/components/admin/common/Card';
import Badge from '@/components/admin/common/Badge';
import Button from '@/components/admin/buttons/Button';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import TableToolbar from '@/components/admin/tables/TableToolbar';
import FilterSelect from '@/components/admin/forms/FilterSelect';
import SearchInput from '@/components/admin/forms/SearchInput';
import { NumberField, SelectField } from '@/components/admin/forms/Field';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import Modal from '@/components/admin/modals/Modal';
import Toggle from '@/components/admin/forms/Toggle';
import useAsync from '@/lib/admin/hooks/useAsync';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { formatCurrency, formatDateTime } from '@/lib/admin/utils/format';
import { errorMessage, getExchangeRate, saveExchangeRate } from '@/lib/api/admin/exchangeRate';
import { getJewelleryRates, getPricedProducts, saveJewelleryRates, saveVariantPrices, type VariantPriceChange } from '@/lib/api/admin/jewelleryPricing';
import { calculatePrice, formatInr, isGold, isSilver } from '@/lib/admin/pricing/calculate';
import type { BackendProduct, JewelleryRates, PriceMode, PriceRow } from '@/lib/types/adminPricing';

// Admin → Pricing. Everything here is saved in the backend:
//  1. Exchange rate (USD ↔ INR) for the website.
//  2. Central jewellery rates: gold, silver, diamond, making charges (INR).
//  3. A price calculator to try the formula.
//  4. Every product variant with its price mode (Calculated / Manual) and today's price.
// Changing the rates never changes saved prices by itself: use "Update to today's rates".

type RateKey = Exclude<keyof JewelleryRates, 'updatedAt'>;

const RATE_FIELDS: { key: RateKey; label: string; hint: string }[] = [
  { key: 'gold24kRatePerGram', label: '24K gold (₹ per gram)', hint: '18K, 14K and 9K are worked out from this' },
  { key: 'silver925RatePerGram', label: '925 silver (₹ per gram)', hint: '' },
  { key: 'diamondRatePerCarat', label: 'Diamond (₹ per carat)', hint: 'One rate for all diamonds' },
  { key: 'goldMakingChargePerGram', label: 'Gold making charge (₹ per gram of metal)', hint: '' },
  { key: 'silverMakingChargePerGram', label: 'Silver making charge (₹ per gram of metal)', hint: '' },
];

/** The five central rates every calculated price uses. */
function JewelleryRatesCard({
  rates,
  onSaved,
  onTyping,
  children,
}: {
  rates: JewelleryRates | null;
  onSaved: (r: JewelleryRates) => void;
  /** The rates as typed (saved values + unsaved changes), for the live price calculation. */
  onTyping: (r: JewelleryRates) => void;
  children?: ReactNode;
}) {
  const [draft, setDraft] = useState<Partial<Record<RateKey, number | null>>>({});
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();

  const value = (k: RateKey) => (k in draft ? draft[k] ?? null : rates?.[k] ?? null);
  const dirty = RATE_FIELDS.some((f) => f.key in draft && draft[f.key] !== (rates?.[f.key] ?? null));
  const invalid = (k: RateKey) => {
    const v = value(k);
    if (v == null) return 'Required';
    if (k.includes('Making') ? v < 0 : v <= 0) return k.includes('Making') ? 'Can’t be negative' : 'Must be more than 0';
    return undefined;
  };
  const valid = RATE_FIELDS.every((f) => !invalid(f.key));
  // A change of more than 10% is usually a typo, so ask first.
  const bigChanges = RATE_FIELDS.filter((f) => {
    const before = rates?.[f.key];
    const after = value(f.key);
    return before && after != null && Math.abs(after - before) / before > 0.1;
  });
  const gold = value('gold24kRatePerGram');
  const typed = JSON.stringify(RATE_FIELDS.map((f) => value(f.key)));
  useEffect(() => {
    const [g, si, d, gm, sm] = JSON.parse(typed) as (number | null)[];
    onTyping({ gold24kRatePerGram: g, silver925RatePerGram: si, diamondRatePerCarat: d, goldMakingChargePerGram: gm, silverMakingChargePerGram: sm });
    // onTyping is a state setter from the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed]);

  const save = async () => {
    setBusy(true);
    try {
      const saved = await saveJewelleryRates({
        gold24kRatePerGram: value('gold24kRatePerGram'),
        silver925RatePerGram: value('silver925RatePerGram'),
        diamondRatePerCarat: value('diamondRatePerCarat'),
        goldMakingChargePerGram: value('goldMakingChargePerGram'),
        silverMakingChargePerGram: value('silverMakingChargePerGram'),
      });
      setDraft({});
      onSaved(saved);
      toast('Rates saved. Saved prices are unchanged; update them in the table below.');
    } catch (error) {
      toast(`Couldn’t save the rates: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="Central jewellery rates (INR)">
      <div className="form-stack" style={{ gap: 14 }}>
        <p className="muted">New products are priced from these. Changing them does <strong>not</strong> change saved prices: use “Update to today’s rates” in the table below.</p>
        <div className="form-grid">
          {RATE_FIELDS.map((f) => (
            <NumberField
              key={f.key}
              id={`rate-${f.key}`}
              label={f.label}
              value={value(f.key)}
              onValueChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))}
              min={0}
              step="0.01"
              error={f.key in draft ? invalid(f.key) : undefined}
              hint={f.key === 'gold24kRatePerGram' && gold ? `18K ${formatInr(gold * 0.75)} · 14K ${formatInr((gold * 14) / 24)} · 9K ${formatInr(gold * 0.375)} per gram` : f.hint || undefined}
            />
          ))}
        </div>
        {rates?.updatedAt && <p className="muted">Last updated {formatDateTime(rates.updatedAt)}</p>}
        {children}
        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
          <Button disabled={!rates || !dirty || !valid} loading={busy} onClick={() => (bigChanges.length ? setConfirm(true) : save())}>
            Save rates
          </Button>
          {dirty && (
            <Button variant="ghost" onClick={() => setDraft({})}>
              Undo changes
            </Button>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Big change in a rate"
        message={`${bigChanges.map((f) => f.label.split(' (')[0]).join(', ')} changes by more than 10%. Save anyway?`}
        confirmLabel="Save rates"
        danger={false}
        onClose={() => setConfirm(false)}
        onConfirm={save}
      />
    </Card>
  );
}

const CALC_METALS = [
  { value: 'Gold|18K', label: '18K gold' },
  { value: 'Gold|14K', label: '14K gold' },
  { value: 'Gold|9K', label: '9K gold' },
  { value: 'Silver|925', label: '925 silver' },
];

/** Try the formula: metal + weight + diamonds → price. */
function PriceCalculatorCard({ rates, usdToInr }: { rates: JewelleryRates | null; usdToInr: number | null }) {
  const [metal, setMetal] = useState(CALC_METALS[0].value);
  const [metalWeight, setMetalWeight] = useState<number | null>(3);
  const [diamondWeight, setDiamondWeight] = useState<number | null>(0.5);
  const [metalName, purity] = metal.split('|');
  const result = rates ? calculatePrice(rates, { metal: metalName, purity, metalWeight, diamondWeight }) : null;

  return (
    <Card title="Price calculator">
      <div className="form-stack" style={{ gap: 14 }}>
        <p className="muted">Updates live as you type the rates on the left (saved or not). Same formula as the backend. Nothing is saved here.</p>
        <div className="form-grid form-grid--3">
          <SelectField id="calc-metal" label="Metal" value={metal} onChange={(e) => setMetal(e.target.value)} options={CALC_METALS} />
          <NumberField id="calc-mw" label="Metal weight (g)" value={metalWeight} onValueChange={setMetalWeight} min={0} step="0.001" />
          <NumberField id="calc-dw" label="Diamond weight (ct)" value={diamondWeight} onValueChange={setDiamondWeight} min={0} step="0.001" />
        </div>
        {!result ? (
          <p className="muted">Enter the rates on the left.</p>
        ) : !result.ok ? (
          <p className="muted">{result.reason}.</p>
        ) : (
          <table className="price-breakdown">
            <tbody>
              <tr><td>Metal</td><td className="num">{formatInr(result.price.metalCost, 2)}</td></tr>
              <tr><td>Diamonds</td><td className="num">{formatInr(result.price.diamondCost, 2)}</td></tr>
              <tr><td>Making charge</td><td className="num">{formatInr(result.price.makingCharge, 2)}</td></tr>
              <tr className="price-breakdown__total">
                <td>Selling price</td>
                <td className="num">
                  {formatInr(result.price.total, 2)}
                  {usdToInr ? <span className="muted"> · {formatCurrency(Math.round(result.price.total / usdToInr))} on the website</span> : null}
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}

/** Today's US dollar rate. Backend prices are in rupees; the shop divides by this to show dollars. */
function ExchangeRateCard() {
  const [version, setVersion] = useState(0);
  const { data: rate, error: loadError } = useAsync(`exchange-rate-${version}`, getExchangeRate);
  const [value, setValue] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const current = rate?.usdToInr ?? null;
  const shown = value ?? current;
  const valid = shown != null && shown >= 1 && shown <= 10000;
  const dirty = value !== null && value !== current;
  // A change of more than 10% is usually a typo (e.g. 9.6 instead of 96), so ask first.
  const bigChange = valid && current != null && Math.abs(shown - current) / current > 0.1;

  const save = async () => {
    if (!valid) return;
    setBusy(true);
    try {
      const saved = await saveExchangeRate(shown);
      setValue(null);
      setVersion((v) => v + 1);
      toast(`Exchange rate saved: $1 = ₹${saved.usdToInr}${saved.savedOn === 'demo' ? ' (demo: this browser only)' : ''}`);
    } catch (error) {
      toast(`Couldn’t save the rate: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  };

  const hint = [
    rate?.updatedAt ? `Last updated ${formatDateTime(rate.updatedAt)}` : null,
    rate?.savedOn === 'demo' ? 'Demo mode: saved in this browser only, until the backend is updated' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card title="Exchange rate">
      <div className="form-stack" style={{ gap: 14 }}>
        <p className="muted">Product prices are stored in rupees. The website divides them by this rate to show US dollars. Update it when the rate changes.</p>
        {loadError && <p className="muted">Couldn’t load the current rate. Check the backend and reload.</p>}
        <NumberField
          id="usd-inr"
          label="1 US dollar = ? Indian rupees"
          value={shown}
          onValueChange={setValue}
          min={1}
          max={10000}
          step="0.01"
          error={value !== null && !valid ? 'Enter a rate between 1 and 10,000' : undefined}
          hint={hint || undefined}
        />
        {valid && <p className="muted">Example: ₹1,00,000 shows as {formatCurrency(Math.round(100000 / shown))} on the website.</p>}
        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
          <Button disabled={!rate || !dirty || !valid} loading={busy} onClick={() => (bigChange ? setConfirm(true) : save())}>
            Save exchange rate
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Big change in the rate"
        message={`The rate changes from ₹${current} to ₹${shown} per dollar — more than 10%. Every price on the website will change. Save it?`}
        confirmLabel="Save rate"
        danger={false}
        onClose={() => setConfirm(false)}
        onConfirm={save}
      />
    </Card>
  );
}

const LIVE_GROUPS = [
  { id: '9K', label: '9K gold', metal: 'Gold', purity: '9K' },
  { id: '14K', label: '14K gold', metal: 'Gold', purity: '14K' },
  { id: '18K', label: '18K gold', metal: 'Gold', purity: '18K' },
  { id: '925', label: '925 silver', metal: 'Silver', purity: '925' },
] as const;
type LiveGroupId = (typeof LIVE_GROUPS)[number]['id'];

/** Which live group a variant belongs to ("14K" gold, "925" silver …), or null. */
const groupOf = (r: PriceRow): LiveGroupId | null => {
  const purity = r.variant.purityName.trim().toUpperCase();
  if (isSilver(r.variant.metalTypeName)) return purity === '925' ? '925' : null;
  if (!isGold(r.variant.metalTypeName)) return null;
  const g = LIVE_GROUPS.find((x) => x.metal === 'Gold' && purity.startsWith(x.purity));
  return g ? g.id : null;
};

/**
 * Live price calculation, one switch per purity.
 * ON  = every product in that purity is priced from the central rates (backend mode CALCULATED),
 *       and is updated automatically each time you save new rates.
 * OFF = prices are fixed (MANUAL) at what they are now.
 */
function LivePriceSwitches({
  rows,
  rates,
  busy,
  onSwitch,
}: {
  rows: PriceRow[];
  rates: JewelleryRates;
  busy: LiveGroupId | null;
  onSwitch: (group: LiveGroupId, on: boolean) => void;
}) {
  const perGram = (g: (typeof LIVE_GROUPS)[number]) => {
    const r = calculatePrice(rates, { metal: g.metal, purity: g.purity, metalWeight: 1, diamondWeight: 0 });
    return r.ok ? `${formatInr(r.price.total, 2)} / g with making` : r.reason;
  };
  return (
    <div className="live-switches">
      <p className="field__label">Live price calculation</p>
      <p className="muted" style={{ fontSize: '0.82rem' }}>
        On: prices for that purity follow the rates above and update every time you save them. Off: prices stay as they are now.
      </p>
      <ul className="list-plain">
        {LIVE_GROUPS.map((g) => {
          const inGroup = rows.filter((r) => groupOf(r) === g.id);
          const live = inGroup.filter((r) => r.variant.priceCalculationMode === 'CALCULATED').length;
          const on = inGroup.length > 0 && live === inGroup.length;
          return (
            <li key={g.id} className="live-switches__row">
              <Toggle
                checked={on}
                onChange={(next) => onSwitch(g.id, next)}
                label={g.label}
                description={`${perGram(g)} · ${inGroup.length === 0 ? 'no products' : `${live} of ${inGroup.length} products live`}`}
              />
              {busy === g.id && <span className="muted">Saving…</span>}
              {!on && live > 0 && <Badge tone="warning">Partly live</Badge>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** /admin/pricing */
export default function PricingPage() {
  const toast = useToast();
  const [ratesVersion, setRatesVersion] = useState(0);
  const [productsVersion, setProductsVersion] = useState(0);
  const { data: loadedRates, error: ratesError } = useAsync(`jewellery-rates-${ratesVersion}`, getJewelleryRates);
  const [savedRates, setSavedRates] = useState<JewelleryRates | null>(null);
  const rates = savedRates ?? loadedRates;
  const [typedRates, setTypedRates] = useState<JewelleryRates | null>(null);
  const [liveBusy, setLiveBusy] = useState<LiveGroupId | null>(null);
  const [liveConfirm, setLiveConfirm] = useState<{ group: LiveGroupId; on: boolean } | null>(null);
  const { data: exchange } = useAsync('pricing-exchange', getExchangeRate);
  const usdToInr = exchange?.usdToInr ?? null;
  const { data: products, error: productsError } = useAsync(`priced-products-${productsVersion}`, getPricedProducts);

  const [search, setSearch] = useState('');
  const [metal, setMetal] = useState('');
  const [mode, setMode] = useState('');
  const [state, setState] = useState('');
  const [confirmAll, setConfirmAll] = useState(false);
  const [manual, setManual] = useState<{ row: PriceRow; price: number | null } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const rows: PriceRow[] = useMemo(() => (products ?? []).flatMap((product) => product.variants.map((variant) => ({ product, variant }))), [products]);

  const todayPrice = (r: PriceRow) =>
    rates ? calculatePrice(rates, { metal: r.variant.metalTypeName, purity: r.variant.purityName, metalWeight: r.variant.metalWeight, diamondWeight: r.variant.diamondWeight }) : null;
  const outOfDate = (r: PriceRow) => {
    const t = todayPrice(r);
    return Boolean(t?.ok && Math.abs(t.price.total - r.variant.sellingPrice) >= 0.01);
  };

  const shown = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (q && !`${r.product.name} ${r.product.sku}`.toLowerCase().includes(q)) return false;
    if (metal === 'gold' && !isGold(r.variant.metalTypeName)) return false;
    if (metal === 'silver' && !isSilver(r.variant.metalTypeName)) return false;
    if (mode && r.variant.priceCalculationMode !== mode) return false;
    if (state === 'outdated' && !(r.variant.priceCalculationMode === 'CALCULATED' && outOfDate(r))) return false;
    return true;
  });
  const toUpdate = shown.filter((r) => r.variant.priceCalculationMode === 'CALCULATED' && outOfDate(r));
  const calculatedCount = rows.filter((r) => r.variant.priceCalculationMode === 'CALCULATED').length;

  /** Save changes grouped per product (one backend request per product). */
  const apply = async (changes: { row: PriceRow; change: Omit<VariantPriceChange, 'variant'> }[]) => {
    const byProduct = new Map<number, { product: BackendProduct; list: VariantPriceChange[] }>();
    changes.forEach(({ row, change }) => {
      const entry = byProduct.get(row.product.id) ?? { product: row.product, list: [] };
      entry.list.push({ variant: row.variant, ...change });
      byProduct.set(row.product.id, entry);
    });
    const failed: string[] = [];
    for (const { product, list } of byProduct.values()) {
      try {
        await saveVariantPrices(product, list);
      } catch (error) {
        failed.push(`${product.name}: ${errorMessage(error)}`);
      }
    }
    setProductsVersion((v) => v + 1);
    return failed;
  };

  const run = async (key: string, label: string, changes: Parameters<typeof apply>[0]) => {
    setBusyKey(key);
    try {
      const failed = await apply(changes);
      toast(failed.length ? `Not saved: ${failed.join(' · ')}` : label);
    } finally {
      setBusyKey(null);
    }
  };

  /** Turn live pricing on (CALCULATED, recalculated now) or off (MANUAL at today's price) for one purity. */
  const switchGroup = async (group: LiveGroupId, on: boolean) => {
    const label = LIVE_GROUPS.find((g) => g.id === group)!.label;
    const targets = rows.filter((r) => groupOf(r) === group && (on ? r.variant.priceCalculationMode !== 'CALCULATED' || outOfDate(r) : r.variant.priceCalculationMode === 'CALCULATED'));
    if (targets.length === 0) return;
    setLiveBusy(group);
    try {
      const failed = await apply(targets.map((row) => ({ row, change: on ? { mode: 'CALCULATED' as const } : { mode: 'MANUAL' as const, sellingPrice: row.variant.sellingPrice } })));
      toast(failed.length ? `Not saved: ${failed.join(' · ')}` : `${label}: live price calculation ${on ? 'on' : 'off'} (${targets.length} prices)`);
    } finally {
      setLiveBusy(null);
    }
  };

  /** After new rates are saved: update every live (CALCULATED) price in purities whose switch is fully on. */
  const refreshLiveGroups = async (newRates: JewelleryRates) => {
    const liveGroups = LIVE_GROUPS.filter((g) => {
      const inGroup = rows.filter((r) => groupOf(r) === g.id);
      return inGroup.length > 0 && inGroup.every((r) => r.variant.priceCalculationMode === 'CALCULATED');
    }).map((g) => g.id);
    const targets = rows.filter((r) => {
      const g = groupOf(r);
      if (!g || !liveGroups.includes(g)) return false;
      const t = calculatePrice(newRates, { metal: r.variant.metalTypeName, purity: r.variant.purityName, metalWeight: r.variant.metalWeight, diamondWeight: r.variant.diamondWeight });
      return t.ok && Math.abs(t.price.total - r.variant.sellingPrice) >= 0.01;
    });
    if (targets.length === 0) return;
    const failed = await apply(targets.map((row) => ({ row, change: { mode: 'CALCULATED' as const } })));
    toast(failed.length ? `Live prices not all updated: ${failed.join(' · ')}` : `${targets.length} live prices updated to the new rates`);
  };

  const rowKey = (r: PriceRow) => `${r.product.id}-${r.variant.id}`;
  const modeBadge = (m: PriceMode) => (m === 'CALCULATED' ? <Badge tone="info">Calculated</Badge> : <Badge tone="neutral">Manual</Badge>);
  const usd = (inr: number) => (usdToInr ? formatCurrency(Math.round(inr / usdToInr)) : '');

  const columns: Column<PriceRow>[] = [
    {
      key: 'name',
      header: 'Product',
      sortValue: (r) => r.product.name,
      render: (r) => (
        <div>
          <div className="cell-title">{r.product.name}</div>
          <div className="cell-sub">{r.product.sku} · {r.product.categoryName}</div>
        </div>
      ),
    },
    {
      key: 'metal',
      header: 'Metal and stones',
      sortValue: (r) => `${r.variant.metalTypeName} ${r.variant.purityName}`,
      render: (r) => (
        <div>
          <div>{r.variant.purityName} {r.variant.metalTypeName}{r.variant.metalColour ? ` · ${r.variant.metalColour}` : ''}{r.variant.size ? ` · size ${r.variant.size}` : ''}</div>
          <div className="cell-sub">{r.variant.metalWeight ?? '—'} g metal · {r.variant.diamondWeight ?? 0} ct diamonds</div>
        </div>
      ),
    },
    { key: 'mode', header: 'Price mode', sortValue: (r) => r.variant.priceCalculationMode, render: (r) => modeBadge(r.variant.priceCalculationMode) },
    {
      key: 'price',
      header: 'Selling price',
      align: 'right',
      sortValue: (r) => r.variant.sellingPrice,
      render: (r) => (
        <div>
          <strong className="num">{formatInr(r.variant.sellingPrice)}</strong>
          <div className="cell-sub num">{usd(r.variant.sellingPrice)}</div>
        </div>
      ),
    },
    {
      key: 'today',
      header: 'With today’s rates',
      align: 'right',
      sortValue: (r) => {
        const t = todayPrice(r);
        return t?.ok ? t.price.total : -1;
      },
      render: (r) => {
        const t = todayPrice(r);
        if (!t) return <span className="muted">…</span>;
        if (!t.ok) return <span className="cell-sub">{t.reason}</span>;
        const diff = t.price.total - r.variant.sellingPrice;
        const pct = r.variant.sellingPrice ? (diff / r.variant.sellingPrice) * 100 : 0;
        return (
          <div>
            <span className="num">{formatInr(t.price.total)}</span>
            <div className="cell-sub num">{Math.abs(diff) < 0.01 ? 'Up to date' : `${diff > 0 ? '▲' : '▼'} ${Math.abs(pct).toFixed(1)}%`}</div>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (r) => {
        const t = todayPrice(r);
        const key = rowKey(r);
        const calc = r.variant.priceCalculationMode === 'CALCULATED';
        return (
          <span className="row-actions" style={{ gap: 6 }}>
            {calc && outOfDate(r) && (
              <Button size="sm" loading={busyKey === key} onClick={() => run(key, `${r.product.name}: price updated`, [{ row: r, change: { mode: 'CALCULATED' } }])}>
                Update
              </Button>
            )}
            {!calc && t?.ok && (
              <Button size="sm" variant="secondary" loading={busyKey === key} onClick={() => run(key, `${r.product.name}: now calculated`, [{ row: r, change: { mode: 'CALCULATED' } }])}>
                Use calculated
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setManual({ row: r, price: r.variant.sellingPrice })}>
              {calc ? 'Set manual price' : 'Edit price'}
            </Button>
          </span>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader title="Pricing" description="Exchange rate, central jewellery rates and the price of every product. All saved in the backend." />
      {ratesError && <p className="alert alert--error" style={{ marginBottom: 16 }}>Couldn’t load the jewellery rates: {ratesError}. Is the backend running?</p>}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <JewelleryRatesCard
          rates={rates}
          onTyping={setTypedRates}
          onSaved={(r) => {
            setSavedRates(r);
            setRatesVersion((v) => v + 1);
            void refreshLiveGroups(r);
          }}
        >
          {typedRates && products && (
            <LivePriceSwitches rows={rows} rates={typedRates} busy={liveBusy} onSwitch={(group, on) => setLiveConfirm({ group, on })} />
          )}
        </JewelleryRatesCard>
        <div className="form-stack" style={{ gap: 24, alignContent: 'start' }}>
          <PriceCalculatorCard rates={typedRates ?? rates} usdToInr={usdToInr} />
          <ExchangeRateCard />
        </div>
      </div>

      <h2 className="card__title" style={{ margin: '8px 0 4px' }}>Product prices</h2>
      <p className="muted" style={{ marginBottom: 12 }}>
        <strong>Calculated</strong> = price comes from the central rates (updated only when you press Update). <strong>Manual</strong> = you type the price.
        {' '}{calculatedCount} of {rows.length} variants are calculated.
      </p>
      <TableToolbar
        actions={
          <Button disabled={toUpdate.length === 0} onClick={() => setConfirmAll(true)}>
            Update {toUpdate.length} calculated price{toUpdate.length === 1 ? '' : 's'} to today’s rates
          </Button>
        }
      >
        <SearchInput value={search} onChange={setSearch} placeholder="Search name or SKU" />
        <FilterSelect label="Metal" value={metal} onChange={setMetal} options={[{ value: '', label: 'All metals' }, { value: 'gold', label: 'Gold' }, { value: 'silver', label: 'Silver' }]} />
        <FilterSelect label="Price mode" value={mode} onChange={setMode} options={[{ value: '', label: 'All modes' }, { value: 'CALCULATED', label: 'Calculated' }, { value: 'MANUAL', label: 'Manual' }]} />
        <FilterSelect label="Show" value={state} onChange={setState} options={[{ value: '', label: 'All prices' }, { value: 'outdated', label: 'Calculated, not up to date' }]} />
      </TableToolbar>
      <DataTable
        caption="Product prices"
        columns={columns}
        rows={shown}
        rowKey={rowKey}
        loading={!products && !productsError}
        error={productsError}
        pageSize={25}
        emptyTitle="No prices to show"
        emptyText="Change the search or filters."
      />

      <ConfirmDialog
        open={Boolean(liveConfirm)}
        title={liveConfirm?.on ? 'Turn on live price calculation?' : 'Turn off live price calculation?'}
        message={
          liveConfirm
            ? liveConfirm.on
              ? `Every ${LIVE_GROUPS.find((g) => g.id === liveConfirm.group)!.label} product will be priced from the saved rates now, and again each time you save new rates. Prices on the website change.`
              : `${LIVE_GROUPS.find((g) => g.id === liveConfirm.group)!.label} prices stay at what they are now and no longer follow the rates.`
            : ''
        }
        confirmLabel={liveConfirm?.on ? 'Turn on' : 'Turn off'}
        danger={false}
        onClose={() => setLiveConfirm(null)}
        onConfirm={async () => {
          if (liveConfirm) await switchGroup(liveConfirm.group, liveConfirm.on);
        }}
      />

      <ConfirmDialog
        open={confirmAll}
        title="Update prices to today’s rates?"
        message={`${toUpdate.length} calculated price${toUpdate.length === 1 ? '' : 's'} will change on the website. Manual prices stay as they are.`}
        confirmLabel="Update prices"
        danger={false}
        onClose={() => setConfirmAll(false)}
        onConfirm={() => run('all', `${toUpdate.length} prices updated`, toUpdate.map((row) => ({ row, change: { mode: 'CALCULATED' as const } })))}
      />

      <Modal
        open={Boolean(manual)}
        onClose={() => setManual(null)}
        title={manual ? `Manual price: ${manual.row.product.name}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setManual(null)}>Cancel</Button>
            <Button
              disabled={!manual || manual.price == null || manual.price < 0}
              loading={busyKey === 'manual'}
              onClick={async () => {
                if (!manual || manual.price == null) return;
                const m = manual;
                setManual(null);
                await run('manual', `${m.row.product.name}: manual price saved`, [{ row: m.row, change: { mode: 'MANUAL', sellingPrice: m.price! } }]);
              }}
            >
              Save manual price
            </Button>
          </>
        }
      >
        {manual && (
          <div className="form-stack" style={{ gap: 12 }}>
            <p className="muted">
              {manual.row.variant.purityName} {manual.row.variant.metalTypeName} · {manual.row.variant.metalWeight ?? '—'} g. This price stays fixed when the central rates change.
            </p>
            <NumberField
              id="manual-price"
              label="Selling price (₹)"
              value={manual.price}
              onValueChange={(price) => setManual({ ...manual, price })}
              min={0}
              step="1"
              hint={manual.price ? `Shows as ${usd(manual.price)} on the website` : undefined}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
