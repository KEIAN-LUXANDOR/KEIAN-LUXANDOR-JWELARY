import SearchSelect from '@/components/ui/SearchSelect';
import { TextField } from '@/components/ui/FormField';
import { COUNTRY_CHOICES, exactChoice, findCountry } from '@/lib/countries';
import type { FormErrors } from '@/lib/validators/common';
import type { AddressInput } from '@/lib/types/account';

interface AddressFieldsProps {
  idPrefix: string;
  values: AddressInput;
  errors: FormErrors<AddressInput>;
  onChange: (values: AddressInput) => void;
}

/** Address inputs, shared by the address book and checkout. State list and postal code follow the chosen country. */
export default function AddressFields({ idPrefix, values, errors, onChange }: AddressFieldsProps) {
  const country = findCountry(values.country);

  const field = (name: keyof AddressInput, label: string, opts: { full?: boolean; autoComplete?: string; type?: string } = {}) => (
    <TextField
      id={`${idPrefix}-${name}`}
      label={label}
      value={values[name]}
      error={errors[name]}
      full={opts.full}
      type={opts.type}
      autoComplete={opts.autoComplete}
      onChange={(e) => onChange({ ...values, [name]: e.target.value })}
    />
  );

  const changeCountry = (name: string) => {
    const states = findCountry(name)?.states;
    // Keep the state only if it exists in the new country.
    const state = states ? exactChoice(states, values.state)?.value ?? '' : country?.states ? '' : values.state;
    onChange({ ...values, country: name, state });
  };

  return (
    <>
      <SearchSelect id={`${idPrefix}-country`} label="Country / Region" full choices={COUNTRY_CHOICES} value={country?.name ?? ''} error={errors.country} autoComplete="country-name" onChange={changeCountry} />
      {field('firstName', 'First Name', { autoComplete: 'given-name' })}
      {field('lastName', 'Last Name', { autoComplete: 'family-name' })}
      {field('line1', 'Address', { full: true, autoComplete: 'address-line1' })}
      {field('line2', 'Apartment, suite, etc. (optional)', { full: true, autoComplete: 'address-line2' })}
      {field('city', 'City', { autoComplete: 'address-level2' })}
      {country?.states ? (
        <SearchSelect
          key={country.code}
          id={`${idPrefix}-state`}
          label={country.stateLabel ?? 'State'}
          choices={country.states}
          value={exactChoice(country.states, values.state)?.value ?? ''}
          error={errors.state}
          autoComplete="address-level1"
          onChange={(state) => onChange({ ...values, state })}
        />
      ) : (
        field('state', 'State or region (optional)', { autoComplete: 'address-level1' })
      )}
      {field('zip', country?.postal?.label ?? 'Postal code (if you have one)', { autoComplete: 'postal-code' })}
      {field('phone', 'Phone (optional)', { autoComplete: 'tel', type: 'tel' })}
    </>
  );
}
