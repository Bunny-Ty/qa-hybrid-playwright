import type { Page } from '@playwright/test';
import { ProductDetailPage } from '../pages/product-detail-page';

export async function addToCart(page: Page, productId: string, quantity = 1): Promise<void> {
  const productPage = new ProductDetailPage(page);
  await productPage.open(productId);
  if (quantity > 1) {
    await productPage.setQuantity(quantity);
  }
  await productPage.addToCart();
}