import { isBlank, isPhone, type FormErrors } from './common';
import { DEFAULT_COUNTRY, exactChoice, findCountry } from '@/lib/countries';
import type { AddressInput, ProfileInput } from '@/lib/types/account';

export const EMPTY_ADDRESS: AddressInput = { firstName: '', lastName: '', line1: '', line2: '', city: '', state: '', zip: '', country: DEFAULT_COUNTRY, phone: '' };

export const validateAddress = (v: AddressInput): FormErrors<AddressInput> => {
  const e: FormErrors<AddressInput> = {};
  (['firstName', 'lastName', 'line1', 'city'] as const).forEach((k) => {
    if (isBlank(v[k])) e[k] = 'Required';
  });
  const country = findCountry(v.country);
  if (!country) e.country = 'Choose a country from the list';
  if (country?.states && !exactChoice(country.states, v.state)) e.state = `Choose a ${(country.stateLabel ?? 'state').toLowerCase()} from the list`;
  if (country?.postal && !new RegExp(country.postal.pattern, 'i').test(v.zip.trim())) e.zip = `Enter a valid ${country.postal.label}, like ${country.postal.example}`;
  if (v.phone && !isPhone(v.phone)) e.phone = 'Enter a valid phone number';
  return e;
};

/** Same spelling everywhere: "usa" → "United States", "new york" → "NY", "sw1a 1aa" → "SW1A 1AA". Unknown words stay as they are. */
export const tidyAddress = <T extends AddressInput>(a: T): T => {
  const country = findCountry(a.country);
  const state = country?.states ? exactChoice(country.states, a.state)?.value ?? a.state : a.state;
  return { ...a, country: country?.name ?? a.country, state, zip: a.zip.trim().toUpperCase() };
};

export const validateProfile = (v: ProfileInput): FormErrors<ProfileInput> => {
  const e: FormErrors<ProfileInput> = {};
  if (isBlank(v.firstName)) e.firstName = 'Required';
  if (isBlank(v.lastName)) e.lastName = 'Required';
  if (v.phone && !isPhone(v.phone)) e.phone = 'Enter a valid phone number';
  return e;
};

export const formatAddress = (a: AddressInput): string =>
  [a.line1, a.line2, a.city, `${a.state} ${a.zip}`.trim(), a.country].filter(Boolean).join(', ');
