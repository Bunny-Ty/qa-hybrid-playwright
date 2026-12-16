import { expect, test } from '../src/fixtures/test';
import { CartPage } from '../src/pages/cart-page';
import { ProductDetailPage } from '../src/pages/product-detail-page';
import { parseMoney } from '../src/support/money';
import { knownDefect } from '../src/support/known-defect';

test.describe('Cart', () => {
  test('TC-CART-001: Add a product from the product page', { tag: '@smoke' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.addToCart();

    await expect(page.getByTestId('nav-cart')).toHaveText('1');
    const cart = new CartPage(page);
    await cart.open();
    await expect(cart.titles).toHaveText([product.name]);
    await expect(cart.quantities).toHaveValue('1');
  });

  test('TC-CART-002: Add a product through the API', { tag: '@smoke' }, async ({ carts, products }) => {
    const product = await products.firstInStock();
    const cartId = await carts.create();

    const response = await carts.addItem(cartId, product.id, 1);

    expect(response.status()).toBe(200);
    const cart = await carts.get(cartId);
    expect(cart.cart_items.map((item) => [item.product_id, item.quantity])).toEqual([[product.id, 1]]);
  });

  test('TC-CART-003: A product added in the browser is in the cart on the server', { tag: '@smoke' }, async ({ page, products, carts }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    const cartId = await productPage.addToCart();

    const cart = await carts.get(cartId);
    expect(cart.cart_items.map((item) => [item.product_id, item.quantity])).toEqual([[product.id, 1]]);
  });

  test('TC-CART-008: Adding the same product twice increases the quantity', { tag: '@regression' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.addToCart();
    await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await expect(cart.titles).toHaveCount(1);
    await expect(cart.quantities).toHaveValue('2');
  });

  test('TC-CART-011: The API does not accept more than 99 items of one product', { tag: '@regression' }, async ({ carts, products }) => {
    const product = await products.firstInStock();
    const cartId = await carts.create();

    const response = await carts.addItem(cartId, product.id, 100);

    expect(response.status()).toBe(422);
    expect((await carts.get(cartId)).cart_items).toEqual([]);
  });

  test('TC-CART-014: The cart total is correct for a larger quantity', { tag: '@regression' }, async ({ page, products, carts }) => {
    const product = await products.firstInStock();
    const unitPrice = (await products.getById(product.id)).price;
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.setQuantity(5);
    const cartId = await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await expect(cart.lineTotals.first()).toContainText((unitPrice * 5).toFixed(2));
    expect((await carts.get(cartId)).cart_items[0].quantity).toBe(5);
  });

  test('TC-CART-004: The line total follows the quantity', { tag: '@regression' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await cart.setQuantity(0, 2);

    await expect(cart.lineTotals.first()).toContainText((product.price * 2).toFixed(2));
  });

  test('TC-CART-005: The cart total is the sum of all lines', { tag: '@regression' }, async ({ page, products }) => {
    const [first, second] = await products.inStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(first.id);
    await productPage.addToCart();
    await productPage.open(second.id);
    await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await cart.setQuantity(0, 3);
    await expect(cart.lineTotals.first()).toContainText((first.price * 3).toFixed(2));

    const lines = (await cart.lineTotals.allTextContents()).map(parseMoney);
    expect(lines).toHaveLength(2);
    await expect(cart.total).toContainText((lines[0] + lines[1]).toFixed(2));
  });

  for (const value of [0, -1]) {
    test(`TC-CART-009: A quantity of zero or less is not accepted (${value})`, { tag: '@regression' }, async ({ page, products, carts }) => {
      const product = await products.firstInStock();
      const productPage = new ProductDetailPage(page);
      await productPage.open(product.id);
      await productPage.setQuantity(3);
      const cartId = await productPage.addToCart();

      const cart = new CartPage(page);
      await cart.open();
      await expect(cart.quantities).toHaveValue('3');
      const input = cart.quantities.first();
      await input.fill(String(value));
      await input.press('Tab');

      await expect(input).toHaveValue('1');
      await expect.poll(async () => (await carts.get(cartId)).cart_items[0].quantity).toBe(1);
    });
  }

  test('TC-CART-010: The cart page does not accept more than 99 items of one product', { tag: '@regression' }, async ({ page, products, carts }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    const cartId = await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await cart.setQuantity(0, 100);

    await expect(cart.quantities.first()).toHaveValue('99');
    expect((await carts.get(cartId)).cart_items[0].quantity).toBe(99);
  });

  test('TC-CART-013: The cart is kept after the page is reloaded', { tag: '@regression' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.setQuantity(3);
    await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await expect(cart.quantities).toHaveValue('3');
    await page.reload();

    await expect(cart.titles).toHaveText([product.name]);
    await expect(cart.quantities).toHaveValue('3');
  });

  test('TC-CART-006: Remove a product from the cart', { tag: '@regression' }, async ({ page, products, carts }) => {
    const [first, second] = await products.inStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(first.id);
    await productPage.addToCart();
    await productPage.open(second.id);
    const cartId = await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await cart.remove(0);

    await expect(cart.titles).toHaveText([second.name]);
    await expect(cart.total).toContainText(second.price.toFixed(2));
    expect((await carts.get(cartId)).cart_items.map((item) => item.product_id)).toEqual([second.id]);
  });

  test('TC-CART-007: An empty cart shows a message', { tag: '@regression' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.addToCart();

    const cart = new CartPage(page);
    await cart.open();
    await cart.remove(0);

    await expect(cart.emptyMessage).toBeVisible();
    await expect(cart.proceedToCheckout).toHaveCount(0);
  });

  test('TC-CART-012: The limit of 99 also applies when adding from the product page', { tag: '@regression' }, async ({ page, products, carts }) => {
    knownDefect('BUG-CART-001', 'one more item added to 99 items makes the cart 100 with no message');
    const product = await products.firstInStock();
    const productPage = new ProductDetailPage(page);
    await productPage.open(product.id);
    await productPage.setQuantity(99);
    const cartId = await productPage.addToCart();

    await productPage.open(product.id);
    await productPage.addToCart();

    await expect(page.getByText(/at most 99/)).toBeVisible();
    expect((await carts.get(cartId)).cart_items[0].quantity).toBe(99);
    const cart = new CartPage(page);
    await cart.open();
    await expect(cart.quantities).toHaveValue('99');
  });
});