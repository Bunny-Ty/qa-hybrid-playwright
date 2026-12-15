import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/client';
import { AddressesApi } from '../api/addresses';
import { CartsApi } from '../api/carts';
import { InvoicesApi } from '../api/invoices';
import { ProductsApi } from '../api/products';
import { UsersApi } from '../api/users';
import { API_URL } from '../config';
import { buildCustomer, type NewCustomer } from '../data/customer';

type Fixtures = {
  /** API client pointed at the Toolshop API. */
  api: ApiClient;
  users: UsersApi;
  products: ProductsApi;
  carts: CartsApi;
  addresses: AddressesApi;
  /** API client that is logged in as the registered customer. */
  customerApi: ApiClient;
  /** Invoice endpoints, called as the registered customer. */
  invoices: InvoicesApi;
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

  carts: async ({ api }, use) => {
    await use(new CartsApi(api));
  },

  addresses: async ({ api }, use) => {
    await use(new AddressesApi(api));
  },

  customerApi: async ({ api, customer }, use) => {
    const response = await api.post('/users/login', { email: customer.email, password: customer.password });
    const { access_token: token } = (await response.json()) as { access_token: string };
    await use(api.withToken(token));
  },

  invoices: async ({ customerApi }, use) => {
    await use(new InvoicesApi(customerApi));
  },

  customer: async ({ users }, use) => {
    const customer = buildCustomer();
    await users.register(customer);
    await use(customer);
  },
});

export { expect };