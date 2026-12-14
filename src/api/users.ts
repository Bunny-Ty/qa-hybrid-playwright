import type { ApiClient } from './client';
import type { NewCustomer } from '../data/customer';

export type RegisteredUser = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

/**
 * Data helpers for the user endpoints.
 * They return typed data and throw when the response is not OK.
 * Tests that check status codes use ApiClient directly.
 */
export class UsersApi {
  constructor(private readonly client: ApiClient) {}

  async register(customer: NewCustomer): Promise<RegisteredUser> {
    const response = await this.client.post('/users/register', customer);
    if (!response.ok()) {
      throw new Error(`POST /users/register failed with status ${response.status()}: ${await response.text()}`);
    }
    return (await response.json()) as RegisteredUser;
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.client.post('/users/login', { email, password });
    if (!response.ok()) {
      throw new Error(`POST /users/login failed with status ${response.status()}`);
    }
    return (await response.json()) as LoginResponse;
  }

  async me(): Promise<RegisteredUser> {
    const response = await this.client.get('/users/me');
    if (!response.ok()) {
      throw new Error(`GET /users/me failed with status ${response.status()}`);
    }
    return (await response.json()) as RegisteredUser;
  }
}