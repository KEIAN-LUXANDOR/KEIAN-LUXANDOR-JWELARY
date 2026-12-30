'use client';

import { useState } from 'react';
import PickField from '@/components/admin/forms/PickField';
import { NumberField, SelectField } from '@/components/admin/forms/Field';
import { calculatePrice, formatInr, isSilver } from '@/lib/admin/pricing/calculate';
import { DIAMOND_CLARITIES, DIAMOND_COLOURS, DIAMOND_SHAPES } from '@/lib/admin/products/choices';
import { arrange, estimateWeight, inOrder, silverReady, stonesOf, versionFor, type MetalOption, type Stones } from '@/lib/admin/products/metalChoice';
import type { JewelleryRates } from '@/lib/types/adminPricing';
import type { AdminVariant } from '@/lib/types/adminProduct';

/**
 * Add / Edit product: the diamonds once, then one line per metal (yellow, rose and white gold in 9K, 14K, 18K, and silver).
 * Tick the metals the piece is made in. One typed weight fills the others: the same karat gets the same weight, other metals an estimate.
 */
export default function MetalTable({
  variants,
  metals,
  rates,
  blank,
  errors,
  onChange,
  onRemoveSaved,
  onKeepSaved,
}: {
  variants: AdminVariant[];
  metals: MetalOption[];
  rates: JewelleryRates | null;
  blank: AdminVariant;
  errors: Record<string, string>;
  onChange: (variants: AdminVariant[]) => void;
  /** A saved version was unticked (deleted when the product is saved), or ticked again before that. */
  onRemoveSaved: (id: number) => void;
  onKeepSaved: (id: number) => void;
}) {
  const [typed, setTyped] = useState<number[]>(() => variants.filter((v) => v.metalWeight).map((v) => v.purityId as number));
  const [unticked, setUnticked] = useState<AdminVariant[]>([]); // to put back exactly the same version when it is ticked again
  const saved = variants.some((v) => v.id);
  const main = variants[0]?.purityId ?? null;
  const stones: Stones = stonesOf(variants[0] ?? unticked[unticked.length - 1] ?? blank);
  const mode = variants.every((v) => v.priceCalculationMode === 'MANUAL') ? 'MANUAL' : variants.every((v) => v.priceCalculationMode === 'CALCULATED') ? 'CALCULATED' : 'MIXED';
  const optionOf = (id: number | null) => metals.find((m) => m.purityId === id);
  const priceOf = (v: AdminVariant) => (rates ? calculatePrice(rates, { metal: v.metalTypeName ?? optionOf(v.purityId)?.metalTypeName ?? '', purity: v.purityName ?? optionOf(v.purityId)?.purityName ?? '', metalWeight: v.metalWeight, diamondWeight: v.diamondWeight }) : null);
  const patch = (id: number, p: Partial<AdminVariant>) => onChange(variants.map((v) => (v.purityId === id ? { ...v, ...p } : v)));

  const tick = (m: MetalOption, on: boolean) => {
    if (!on) {
      const gone = variants.find((v) => v.purityId === m.purityId) as AdminVariant;
      setUnticked((u) => [...u, gone]);
      if (gone.id) onRemoveSaved(gone.id);
      onChange(variants.filter((v) => v !== gone));
      return;
    }
    const before = unticked.find((v) => v.purityId === m.purityId);
    setUnticked((u) => u.filter((v) => v !== before));
    if (before?.id) onKeepSaved(before.id);
    onChange(arrange([...variants, before ? { ...before, ...stones } : { ...versionFor(m, variants, metals, blank), ...stones }], metals, main));
  };

  const setWeight = (m: MetalOption, grams: number | null) => {
    const known = grams ? [...new Set([...typed, m.purityId])] : typed.filter((x) => x !== m.purityId);
    setTyped(known);
    onChange(
      variants.map((v) => {
        if (v.purityId === m.purityId) return { ...v, metalWeight: grams };
        if (v.id || known.includes(v.purityId as number) || !grams) return v;
        const to = optionOf(v.purityId);
        const twin = variants.find((x) => x.purityId !== m.purityId && known.includes(x.purityId as number) && x.purityName === v.purityName);
        return { ...v, metalWeight: to?.purityName === m.purityName ? grams : twin ? twin.metalWeight : to ? estimateWeight(grams, m, to) : null };
      }),
    );
  };

  const setMode = (next: string) => {
    if (next !== 'MANUAL' && next !== 'CALCULATED') return;
    onChange(
      variants.map((v) => {
        const p = priceOf(v);
        return { ...v, priceCalculationMode: next, sellingPrice: next === 'MANUAL' && !v.sellingPrice ? (p?.ok ? Math.round(p.price.total) : null) : v.sellingPrice };
      }),
    );
  };

  const setStones = (p: Partial<Stones>) => onChange(variants.map((v) => ({ ...v, ...p })));

  return (
    <div className="metal-form">
      <h3 className="metal-form__title">Diamonds (the same in every metal)</h3>
      <div className="form-grid form-grid--3">
        <NumberField id="mt-pieces" label="Diamond pieces" value={stones.diamondPieces} onValueChange={(x) => setStones({ diamondPieces: x })} min={0} step="1" />
        <NumberField id="mt-carat" label="Total diamond weight (ct)" value={stones.diamondWeight} onValueChange={(x) => setStones({ diamondWeight: x })} min={0} step="0.001" />
        <PickField id="mt-shape" label="Diamond shape" value={stones.diamondShape ?? ''} onChange={(x) => setStones({ diamondShape: x })} choices={DIAMOND_SHAPES} />
        <PickField id="mt-colour" label="Diamond colour" value={stones.diamondColour ?? ''} onChange={(x) => setStones({ diamondColour: x })} choices={DIAMOND_COLOURS} />
        <PickField id="mt-clarity" label="Diamond clarity" value={stones.diamondClarity ?? ''} onChange={(x) => setStones({ diamondClarity: x })} choices={DIAMOND_CLARITIES} />
        <SelectField
          id="mt-mode"
          label="Price"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          options={[...(mode === 'MIXED' ? [{ value: 'MIXED', label: 'Some calculated, some typed' }] : []), { value: 'CALCULATED', label: 'Calculated from the rates' }, { value: 'MANUAL', label: 'Manual (I type the prices)' }]}
        />
      </div>

      <h3 className="metal-form__title">Metals</h3>
      <p className="muted">
        Tick every metal this piece is made in. Type one weight and the others fill in: the same karat gets the same weight, other metals get an <strong>estimate</strong>. Type over it when the workshop gives the real weight.
      </p>
      <div className="metal-table-wrap">
        <table className="metal-table">
          <thead>
            <tr>
              <th scope="col">Metal</th>
              <th scope="col">Weight (g)</th>
              <th scope="col">Price (₹)</th>
              <th scope="col">Shown first in the shop</th>
            </tr>
          </thead>
          <tbody>
            {inOrder(metals).map((m, n, all) => {
              const i = variants.findIndex((v) => v.purityId === m.purityId);
              const v = variants[i];
              const name = isSilver(m.metalTypeName) ? `Silver ${m.purityName}` : `${m.purityName} ${m.metalTypeName}`;
              const price = v && priceOf(v);
              const noSilver = !v && isSilver(m.metalTypeName) && !silverReady(rates) && mode !== 'MANUAL';
              const weightError = v && errors[`v${i}.weight`];
              const priceError = v && errors[`v${i}.price`];
              return (
                <tr key={m.purityId} className={`${v ? '' : 'is-off'} ${n > 0 && all[n - 1].metalTypeId !== m.metalTypeId ? 'is-new-colour' : ''}`}>
                  <th scope="row">
                    <label className="check">
                      <input type="checkbox" checked={Boolean(v)} disabled={noSilver} onChange={(e) => tick(m, e.target.checked)} />
                      {name}
                    </label>
                  </th>
                  <td className={weightError ? 'field--error' : ''}>
                    {v ? (
                      <>
                        <input className="input" type="number" inputMode="decimal" min={0} step="0.001" aria-label={`Weight of ${name} in grams`} aria-invalid={Boolean(weightError)} value={v.metalWeight ?? ''} onChange={(e) => setWeight(m, e.target.value === '' ? null : Number(e.target.value))} />
                        {weightError ? <span className="field-error">{weightError}</span> : v.metalWeight && !typed.includes(m.purityId) ? <span className="metal-table__note">estimate</span> : null}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={priceError ? 'field--error' : ''}>
                    {!v ? (
                      noSilver ? <span className="metal-table__note">Set the silver rate in Pricing first</span> : '—'
                    ) : v.priceCalculationMode === 'MANUAL' ? (
                      <>
                        <input className="input" type="number" inputMode="decimal" min={0} step="1" aria-label={`Price of ${name} in rupees`} aria-invalid={Boolean(priceError)} value={v.sellingPrice ?? ''} onChange={(e) => patch(m.purityId, { sellingPrice: e.target.value === '' ? null : Number(e.target.value) })} />
                        {priceError && <span className="field-error">{priceError}</span>}
                      </>
                    ) : (
                      <span className={price && !price.ok ? 'metal-table__note' : 'num'}>{price?.ok ? formatInr(price.price.total) : price?.reason ?? 'No rates yet'}</span>
                    )}
                  </td>
                  <td>
                    {v && (saved ? main === m.purityId && 'Yes' : <input type="radio" name="mt-main" aria-label={`Show ${name} first in the shop`} checked={main === m.purityId} onChange={() => onChange(arrange(variants, metals, m.purityId))} />)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
