import type { APIResponse } from '@playwright/test';
import type { ApiClient } from './client';

export type CartItem = {
  id: string;
  quantity: number;
  product_id: string;
};

export type Cart = {
  id: string;
  cart_items: CartItem[];
};

/**
 * Data helpers for the cart endpoints.
 * addItem returns the raw response so tests can check any status code.
 */
export class CartsApi {
  constructor(private readonly client: ApiClient) {}

  /** Creates an empty cart and returns its id. */
  async create(): Promise<string> {
    const response = await this.client.post('/carts');
    if (!response.ok()) {
      throw new Error(`POST /carts failed with status ${response.status()}`);
    }
    return ((await response.json()) as { id: string }).id;
  }

  addItem(cartId: string, productId: string, quantity: number): Promise<APIResponse> {
    return this.client.post(`/carts/${cartId}`, { product_id: productId, quantity });
  }

  async get(cartId: string): Promise<Cart> {
    const response = await this.client.get(`/carts/${cartId}`);
    if (!response.ok()) {
      throw new Error(`GET /carts/${cartId} failed with status ${response.status()}`);
    }
    return (await response.json()) as Cart;
  }
}