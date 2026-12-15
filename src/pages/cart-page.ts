import type { Locator, Page } from '@playwright/test';


export class CartPage {
  constructor(private readonly page: Page) {}

  get titles(): Locator {
    return this.page.getByTestId('product-title');
  }

  get quantities(): Locator {
    return this.page.getByTestId('product-quantity');
  }

  get lineTotals(): Locator {
    return this.page.getByTestId('line-price');
  }

  get total(): Locator {
    return this.page.getByTestId('cart-total');
  }

    get emptyMessage(): Locator {
    return this.page.getByText('The cart is empty');
  }

  get proceedToCheckout(): Locator {
    return this.page.getByTestId('proceed-1');
  }

  /** Removes a row with its red button (it has no test id) and waits until the page has sent the request. */
  async remove(row: number): Promise<void> {
    const removed = this.page.waitForResponse(
      (candidate) => candidate.request().method() === 'DELETE' && candidate.url().includes('/product/'),
    );
    await this.page.locator('tr a.btn-danger').nth(row).click();
    await removed;
  }

    /** Changes the quantity of a row and waits until the page has sent the update. */
  async setQuantity(row: number, value: number): Promise<void> {
    const input = this.quantities.nth(row);
    const updated = this.page.waitForResponse(
      (candidate) => candidate.request().method() === 'PUT' && candidate.url().includes('/product/quantity'),
    );
    await input.fill(String(value));
    await input.press('Tab');
    await updated;
  }

  async open(): Promise<void> {
    await this.page.goto('/checkout');
  }
}