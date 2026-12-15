import { expect, type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get paymentSuccess(): Locator {
    return this.page.getByTestId('payment-success-message');
  }

  /** The message after the order is placed. It has no test id. */
  get orderConfirmation(): Locator {
    return this.page.getByText(/Thanks for your order/);
  }

  get confirmButton(): Locator {
    return this.page.getByTestId('finish');
  }

  /** The red boxes with validation messages. They have no test id. */
  get errors(): Locator {
    return this.page.locator('div.alert.alert-danger');
  }

  /** Opens the cart and goes through the sign-in step of a customer who is already logged in. */
  async startAsCustomer(): Promise<void> {
    await this.page.goto('/checkout');
    await this.page.getByTestId('proceed-1').click();
    await this.page.getByTestId('proceed-2').click();
  }

  /** Opens the cart and goes through the sign-in step as a guest. */
  async startAsGuest(email: string, firstName: string, lastName: string): Promise<void> {
    await this.page.goto('/checkout');
    await this.page.getByTestId('proceed-1').click();
    await this.page.locator('a:visible', { hasText: 'Continue as Guest' }).click();
    await this.page.getByTestId('guest-email').fill(email);
    await this.page.getByTestId('guest-first-name').fill(firstName);
    await this.page.getByTestId('guest-last-name').fill(lastName);
    await this.page.getByTestId('guest-submit').click();
    await this.page.getByTestId('proceed-2-guest').click();
  }

  /** Fills the billing address. The app completes street, city and state from the postal code. */
  async fillBillingAddress(): Promise<void> {
    // The page fills the form with the address from the customer profile a moment after it opens.
    // Typing before that is lost, so wait until the page has finished loading.
    await this.page.waitForLoadState('networkidle');
    await this.page.getByTestId('country').selectOption('US');
    await this.page.getByTestId('postal_code').fill('90210');
    await this.page.getByTestId('house_number').fill('42');
    await expect(this.page.getByTestId('street')).not.toHaveValue('');
  }

  async continueToPayment(): Promise<void> {
    await this.page.getByTestId('proceed-3').click();
  }

  /** Goes through the cart, sign-in and billing steps and stops at the payment step. */
  async goToPayment(): Promise<void> {
    await this.startAsCustomer();
    await this.fillBillingAddress();
    await this.continueToPayment();
  }

  async pay(method: string, details: Record<string, string> = {}): Promise<void> {
    await this.page.getByTestId('payment-method').selectOption(method);
    for (const [name, value] of Object.entries(details)) {
      const control = this.page.getByTestId(name);
      if (name === 'monthly_installments') {
        await control.selectOption(value);
      } else {
        await control.fill(value);
      }
    }
  }

  /** The first Confirm checks the payment, the second one places the order. */
  async confirmOrder(): Promise<void> {
    const finish = this.page.getByTestId('finish');
    await finish.click();
    await expect(this.paymentSuccess).toBeVisible();
    // The page needs about a second after the payment check before it uses the billing address that was typed.
    // If the order is placed sooner, it is sent with the address from the customer profile and refused with 422.
    await this.page.waitForTimeout(1000);
    await finish.click();
    await expect(this.orderConfirmation).toBeVisible({ timeout: 10_000 });
  }

  async invoiceNumber(): Promise<string> {
    const text = (await this.orderConfirmation.textContent()) ?? '';
    const match = text.match(/INV-\d+/);
    if (!match) {
      throw new Error(`No invoice number in: ${text}`);
    }
    return match[0];
  }

  /** Places an order for a logged-in customer whose cart already holds a product. */
  async placeOrderAsCustomer(method = 'cash-on-delivery', details: Record<string, string> = {}): Promise<string> {
    await this.startAsCustomer();
    await this.fillBillingAddress();
    await this.continueToPayment();
    await this.pay(method, details);
    await this.confirmOrder();
    return this.invoiceNumber();
  }

  /** Places an order without an account. The cart must already hold a product. */
  async placeOrderAsGuest(email: string, method = 'cash-on-delivery', details: Record<string, string> = {}): Promise<string> {
    await this.startAsGuest(email, 'Guest', 'Tester');
    await this.fillBillingAddress();
    await this.continueToPayment();
    await this.pay(method, details);
    await this.confirmOrder();
    return this.invoiceNumber();
  }
}