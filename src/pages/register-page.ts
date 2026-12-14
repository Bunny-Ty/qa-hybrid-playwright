import { expect, type Locator, type Page } from '@playwright/test';
import type { NewCustomer } from '../data/customer';

const HOUSE_NUMBER = '42';

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/auth/register');
    await expect(this.page.getByTestId('register-form')).toBeVisible();
  }

  /** Input or select with the given data-test name, for example `email`. */
  field(name: string): Locator {
    return this.page.getByTestId(name);
  }

  /** Error message under the given field, for example `email-error`. */
  fieldError(name: string): Locator {
    return this.page.getByTestId(`${name}-error`);
  }

  /** The general error shown above the form, for example "customer already exists". */
  get formError(): Locator {
    return this.page.getByTestId('register-error');
  }

  /**
   * Fills the whole form.
   * With autofillAddress (default) the street, city and state are filled by the page
   * after the postal code lookup. Otherwise they are typed from the customer data.
   */
  async fillForm(customer: NewCustomer, autofillAddress = true): Promise<void> {
    await this.field('first-name').fill(customer.first_name);
    await this.field('last-name').fill(customer.last_name);
    await this.field('dob').fill(customer.dob);
    await this.field('country').selectOption(customer.address.country);
    await this.field('postal_code').fill(customer.address.postal_code);
    await this.field('house_number').fill(HOUSE_NUMBER);

    if (autofillAddress) {
      await expect(this.field('street')).not.toHaveValue('');
    } else {
      await this.field('street').fill(customer.address.street);
      await this.field('city').fill(customer.address.city);
      await this.field('state').fill(customer.address.state);
    }

    await this.field('phone').fill(customer.phone);
    await this.field('email').fill(customer.email);
    await this.field('password').fill(customer.password);
  }

  async submit(): Promise<void> {
    await this.field('register-submit').click();
  }
}