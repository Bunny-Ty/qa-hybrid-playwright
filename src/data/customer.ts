import { randomBytes } from 'node:crypto';

export type Address = {
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
};

export type NewCustomer = {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: Address;
};

/** A unique example.com email, so tests never collide. */
export function uniqueEmail(): string {
  return `a3.${Date.now()}.${randomBytes(3).toString('hex')}@example.com`;
}

/** A random password that meets the rules: 8+ characters, upper and lower case, a number and a symbol. */
export function strongPassword(): string {
  return `Qa!${randomBytes(6).toString('hex')}Zz9`;
}

/** Valid customer data. Pass overrides to build invalid data on purpose. */
export function buildCustomer(overrides: Partial<NewCustomer> = {}): NewCustomer {
  return {
    first_name: 'Test',
    last_name: 'User',
    dob: '1995-05-15',
    phone: '0123456789',
    email: uniqueEmail(),
    password: strongPassword(),
    address: {
      street: 'Test Street 42',
      city: 'Beverly Hills',
      state: 'CA',
      country: 'US',
      postal_code: '90210',
    },
    ...overrides,
  };
}