import type { AddressInput } from '@/components/account/profileTypes';
import type { PaymentMethodId } from '@/components/payments/paymentTypes';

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
