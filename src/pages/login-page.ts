import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/auth/login');
    await expect(this.page.getByTestId('login-form')).toBeVisible();
  }

  /** Input with the given data-test name, for example `email`. */
  field(name: string): Locator {
    return this.page.getByTestId(name);
  }

  /** Error message under the given field, for example `email-error`. */
  fieldError(name: string): Locator {
    return this.page.getByTestId(`${name}-error`);
  }

  /** The general error shown above the form, for example "Invalid email or password". */
  get loginError(): Locator {
    return this.page.getByTestId('login-error');
  }

  async login(email: string, password: string): Promise<void> {
    await this.field('email').fill(email);
    await this.field('password').fill(password);
    await this.field('login-submit').click();
  }
}