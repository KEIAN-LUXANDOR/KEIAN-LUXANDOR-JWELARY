'use client';

import { useState, type FormEvent } from 'react';
import { useUI } from '@/components/providers/UIProvider';
import { useAuth } from '@/components/auth/useAuth';
import { hasErrors, type FormErrors } from '@/lib/validators/common';
import useAddresses from './useAddresses';
import type { AddressInput } from '@/lib/types/account';
import { EMPTY_ADDRESS, formatAddress, tidyAddress, validateAddress } from '@/lib/validators/account';
import AddressFields from './AddressFields';
import './account.css';

export default function AddressBook() {
  const { customer } = useAuth();
  const { showToast } = useUI();
  const { addresses, ready, addAddress, updateAddress, removeAddress, setDefault } = useAddresses(customer?.id ?? null);
  /** Which form is open: 'new', an address id, or none. */
  const [editing, setEditing] = useState<string | null>(null);
  const start = (id: string, input: AddressInput) => {
    setValues(input);
    setErrors({});
    setEditing(id);
  };
  const [values, setValues] = useState<AddressInput>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<FormErrors<AddressInput>>({});

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateAddress(values);
    setErrors(errs);
    if (hasErrors(errs)) return;
    try {
      await (editing && editing !== 'new' ? updateAddress(editing, tidyAddress(values)) : addAddress(tidyAddress(values)));
    } catch (err) {
      showToast(err instanceof Error && err.message ? err.message : 'Address not saved. Please try again.');
      return;
    }
    setValues(EMPTY_ADDRESS);
    setEditing(null);
    showToast('Address saved');
  };

  return (
    <div className="account-panel">
      <h2>Saved Addresses</h2>
      {ready && addresses.length === 0 && !editing && <p className="muted">You haven’t saved any addresses yet.</p>}

      <ul className="address-list">
        {addresses.map((a) => (
          <li key={a.id} className="address-card">
            {a.isDefault && <span className="eyebrow address-card__default">Default</span>}
            <p className="title-text address-card__name">
              {a.firstName} {a.lastName}
            </p>
            <p className="muted">{formatAddress(a)}</p>
            {a.phone && <p className="muted">{a.phone}</p>}
            <div className="address-card__actions">
              <button
                className="link-underline"
                onClick={() => start(a.id, { firstName: a.firstName, lastName: a.lastName, line1: a.line1, line2: a.line2, city: a.city, state: a.state, zip: a.zip, country: a.country, phone: a.phone })}
              >
                Edit
              </button>
              {!a.isDefault && (
                <button className="link-underline" onClick={() => setDefault(a.id)}>
                  Make default
                </button>
              )}
              <button className="link-underline" onClick={() => removeAddress(a.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing ? (
        <form className="form-grid" onSubmit={onSubmit} noValidate>
          <h3 className="field--full">{editing === 'new' ? 'New address' : 'Edit address'}</h3>
          <AddressFields key={editing} idPrefix="addr" values={values} errors={errors} onChange={(next) => {
            setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => values[k as keyof AddressInput] === next[k as keyof AddressInput])));
            setValues(next);
          }} />
          <div className="form-actions field--full">
            <button className="btn" type="submit">
              Save Address
            </button>
            <button className="btn btn--outline" type="button" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button className="btn btn--outline" onClick={() => start('new', EMPTY_ADDRESS)}>
          Add New Address
        </button>
      )}
    </div>
  );
}
