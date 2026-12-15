import type { Locator, Page } from '@playwright/test';
import type { ProductsRequest } from '../api/products';
import { API_URL } from '../config';

export class ProductsPage {
  constructor(private readonly page: Page) {}

  /** Names of the product cards on the page. */
  get names(): Locator {
    return this.page.getByTestId('product-name');
  }

  /** Prices of the product cards on the page. */
  get prices(): Locator {
    return this.page.getByTestId('product-price');
  }

  get noResults(): Locator {
    return this.page.getByTestId('no-results');
  }

  get searchCaption(): Locator {
    return this.page.getByTestId('search-caption');
  }

  /** Opens the home page and returns the product list request that the page sent. */
  async open(): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.page.goto('/'));
  }

  /** Searches for a keyword and returns the request that the page sent. */
  async search(term: string): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.searchWithoutWaiting(term));
  }

  /** Types a keyword and clicks Search, without waiting for a request. */
  async searchWithoutWaiting(term: string): Promise<void> {
    await this.page.getByTestId('search-query').fill(term);
    await this.page.getByTestId('search-submit').click();
  }

  async sortBy(value: string): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.page.getByTestId('sort').selectOption(value));
  }

  async filterByCategory(categoryId: string): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.page.getByTestId(`category-${categoryId}`).check());
  }

  async filterByBrand(brandId: string): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.page.getByTestId(`brand-${brandId}`).check());
  }

  async goToPage(number: number): Promise<ProductsRequest> {
    return this.afterProductsRequest(() => this.page.getByLabel(`Page-${number}`, { exact: true }).click());
  }

  /**
   * Runs the action and waits for the product list request that it triggers.
   * The UI sends the criteria as a JSON body with the QUERY method, so they are read from the body.
   */
  private async afterProductsRequest(action: () => Promise<unknown>): Promise<ProductsRequest> {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (candidate) =>
          ['GET', 'QUERY'].includes(candidate.request().method()) && candidate.url().startsWith(`${API_URL}/products`),
      ),
      action(),
    ]);

    const request = response.request();
    const url = new URL(response.url());
    const params: Record<string, string> =
      request.method() === 'QUERY' ? (request.postDataJSON() ?? {}) : Object.fromEntries(url.searchParams);

    return { path: url.pathname, params };
  }
}