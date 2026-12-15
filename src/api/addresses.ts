import type { ApiClient } from './client';

export type Address = {
  street: string;
  house_number: string;
  city: string;
  state: string;
  country: string;
  postcode: string;
};

export class AddressesApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * Looks up the address that the app creates for a country, postal code and house number.
   * The invoice endpoint accepts only addresses that match this lookup.
   */
  async lookup(country: string, postcode: string, houseNumber: string): Promise<Address> {
    const response = await this.client.get('/postcode-lookup', {
      country,
      postcode,
      house_number: houseNumber,
    });
    if (!response.ok()) {
      throw new Error(`GET /postcode-lookup failed with status ${response.status()}`);
    }
    return (await response.json()) as Address;
  }
}