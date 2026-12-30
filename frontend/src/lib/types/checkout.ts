import type { AddressInput } from './account';
import type { PaymentMethodId } from './payment';

export interface CheckoutValues {
  email: string;
  address: AddressInput;
  paymentMethod: PaymentMethodId;
  acceptTerms: boolean;
}

export interface CheckoutErrors {
  email?: string;
  address: Partial<Record<keyof AddressInput, string>>;
  acceptTerms?: string;
}
