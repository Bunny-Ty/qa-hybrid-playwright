import type { Locator, Page } from '@playwright/test';

export class ProductDetailPage {
  constructor(private readonly page: Page) {}

  get quantity(): Locator {
    return this.page.getByTestId('quantity');
  }

  async open(productId: string): Promise<void> {
    await this.page.goto(`/product/${productId}`);
  }

  async setQuantity(value: number): Promise<void> {
    await this.quantity.fill(String(value));
  }

  /** Clicks Add to cart and returns the id of the cart that the page used. */
  async addToCart(): Promise<string> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (candidate) =>
          candidate.request().method() === 'POST' && /\/carts\/[^/]+$/.test(new URL(candidate.url()).pathname),
      ),
      this.page.getByTestId('add-to-cart').click(),
    ]);
    return new URL(response.url()).pathname.split('/').pop() as string;
  }
}