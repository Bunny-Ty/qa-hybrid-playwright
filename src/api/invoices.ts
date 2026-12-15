import type { APIResponse } from '@playwright/test';
import type { Address } from './addresses';
import type { ApiClient } from './client';
import type { Page } from './products';

export type Invoice = {
  id: string;
  invoice_number: string;
  status: string;
  total: number;
};

export type InvoiceRequest = {
  billing_street: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_postal_code: string;
  payment_method: string;
  payment_details: Record<string, string>;
  cart_id: string;
};

/** Builds an invoice request from a looked-up address and a cart. */
export function invoiceRequest(
  address: Address,
  cartId: string,
  paymentMethod = 'cash-on-delivery',
  paymentDetails: Record<string, string> = {},
): InvoiceRequest {
  return {
    billing_street: address.street,
    billing_city: address.city,
    billing_state: address.state,
    billing_country: address.country,
    billing_postal_code: address.postcode,
    payment_method: paymentMethod,
    payment_details: paymentDetails,
    cart_id: cartId,
  };
}

/** Invoice endpoints. The client must be logged in as the customer. */
export class InvoicesApi {
  constructor(private readonly client: ApiClient) {}

  create(request: InvoiceRequest): Promise<APIResponse> {
    return this.client.post('/invoices', request);
  }

  async list(): Promise<Page<Invoice>> {
    const response = await this.client.get('/invoices');
    if (!response.ok()) {
      throw new Error(`GET /invoices failed with status ${response.status()}`);
    }
    return (await response.json()) as Page<Invoice>;
  }
}