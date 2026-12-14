import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/client';
import { ProductsApi } from '../api/products';
import { UsersApi } from '../api/users';
import { API_URL } from '../config';
import { buildCustomer, type NewCustomer } from '../data/customer';

type Fixtures = {
  /** API client pointed at the Toolshop API. */
  api: ApiClient;
  users: UsersApi;
  products: ProductsApi;
  /** A new customer, registered through the API before the test starts. */
  customer: NewCustomer;
};

export const test = base.extend<Fixtures>({
  api: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: API_URL });
    await use(new ApiClient(context));
    await context.dispose();
  },

  users: async ({ api }, use) => {
    await use(new UsersApi(api));
  },

  products: async ({ api }, use) => {
    await use(new ProductsApi(api));
  },

  customer: async ({ users }, use) => {
    const customer = buildCustomer();
    await users.register(customer);
    await use(customer);
  },
});

export { expect };