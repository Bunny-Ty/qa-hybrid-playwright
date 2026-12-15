import type { ApiClient } from './client';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  in_stock: boolean;
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string };
};

export type Page<T> = {
  current_page: number;
  data: T[];
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

/** A product list request: the path and the query criteria that the UI sent. */
export type ProductsRequest = {
  path: string;
  params: Record<string, string>;
};

type Params = Record<string, string | number | boolean>;

/**
 * Data helpers for the product endpoints.
 * They return typed data and throw when the response is not OK.
 * Tests that check status codes use ApiClient directly.
 */
export class ProductsApi {
  constructor(private readonly client: ApiClient) {}

  async list(params: Params = {}): Promise<Page<Product>> {
    const response = await this.client.get('/products', params);
    if (!response.ok()) {
      throw new Error(`GET /products failed with status ${response.status()}`);
    }
    return (await response.json()) as Page<Product>;
  }

  async search(query: string): Promise<Page<Product>> {
    const response = await this.client.get('/products/search', { q: query });
    if (!response.ok()) {
      throw new Error(`GET /products/search failed with status ${response.status()}`);
    }
    return (await response.json()) as Page<Product>;
  }

  /** Repeats a request that the UI sent (the UI sends QUERY with a JSON body) as a GET with the same criteria. */
  async listFrom(request: ProductsRequest): Promise<Page<Product>> {
    const response = await this.client.get(request.path, request.params);
    if (!response.ok()) {
      throw new Error(`GET ${request.path} failed with status ${response.status()}`);
    }
    return (await response.json()) as Page<Product>;
  }

  async getById(id: string): Promise<Product> {
    const response = await this.client.get(`/products/${id}`);
    if (!response.ok()) {
      throw new Error(`GET /products/${id} failed with status ${response.status()}`);
    }
    return (await response.json()) as Product;
  }
}