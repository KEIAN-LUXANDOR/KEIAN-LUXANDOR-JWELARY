import { describe, expect, it } from 'vitest';
import { COUNTRY_CHOICES, searchChoices } from '@/lib/countries';
import { EMPTY_ADDRESS, formatAddress, tidyAddress, validateAddress } from '@/lib/validators/account';

const us = { ...EMPTY_ADDRESS, firstName: 'A', lastName: 'B', line1: '1 Main St', city: 'New York', state: 'NY', zip: '10001' };
const names = (q: string) => searchChoices(COUNTRY_CHOICES, q).map((c) => c.name);

describe('addresses in many countries', () => {
  it('starts with United States and needs a real state and ZIP', () => {
    expect(EMPTY_ADDRESS.country).toBe('United States');
    expect(validateAddress(us)).toEqual({});
    expect(validateAddress({ ...us, zip: '10001-1234' })).toEqual({});
    expect(validateAddress({ ...us, zip: '1000' }).zip).toContain('ZIP code');
    expect(validateAddress({ ...us, state: 'Gujarat' }).state).toBeTruthy();
  });
  it('follows the chosen country', () => {
    expect(validateAddress({ ...us, country: 'India', state: 'Gujarat', zip: '395003' })).toEqual({});
    expect(validateAddress({ ...us, country: 'India', state: 'NY', zip: '10001' })).toHaveProperty('zip');
    expect(validateAddress({ ...us, country: 'Hong Kong', state: '', zip: '' })).toEqual({});
    expect(validateAddress({ ...us, country: 'Atlantis' }).country).toBeTruthy();
  });
  it('finds countries by other names', () => {
    expect(names('usa')[0]).toBe('United States');
    expect(names('uk')[0]).toBe('United Kingdom');
    expect(names('dubai')[0]).toBe('United Arab Emirates');
    expect(names('hong')[0]).toBe('Hong Kong');
    expect(names('ind')[0]).toBe('India');
    expect(names('curacao')).toEqual(['Curaçao']);
  });
  it('tidies and prints addresses', () => {
    expect(tidyAddress({ ...us, country: 'usa', state: 'new york' })).toMatchObject({ country: 'United States', state: 'NY' });
    expect(formatAddress({ ...us, city: 'Central', state: '', zip: '', country: 'Hong Kong' })).toBe('1 Main St, Central, Hong Kong');
    expect(formatAddress(us)).toBe('1 Main St, New York, NY 10001, United States');
  });
});
