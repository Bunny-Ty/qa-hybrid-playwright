import { invoiceRequest, type Invoice } from '../src/api/invoices';
import { expect, test } from '../src/fixtures/test';
import { CheckoutPage } from '../src/pages/checkout-page';
import { addToCart } from '../src/support/add-to-cart';
import { knownDefect } from '../src/support/known-defect';
import { signIn } from '../src/support/sign-in';

const cardExpiry = `12/${new Date().getFullYear() + 2}`;

type Payment = [id: string, title: string, method: string, details: Record<string, string>];

const payments: Payment[] = [
  ['TC-CHK-003', 'Pay by bank transfer', 'bank-transfer', { bank_name: 'Test Bank', account_name: 'Test User', account_number: '123456789' }],
  ['TC-CHK-004', 'Pay by credit card', 'credit-card', { credit_card_number: '1111-1111-1111-1111', expiration_date: cardExpiry, cvv: '123', card_holder_name: 'Test User' }],
  ['TC-CHK-005', 'Pay by gift card', 'gift-card', { gift_card_number: 'ABCD1234EFGH5678', validation_code: '1234' }],
  ['TC-CHK-006', 'Pay with buy now pay later', 'buy-now-pay-later', { monthly_installments: '3' }],
];

test.describe('Checkout', () => {
  test('TC-CHK-001: Pay with cash on delivery', { tag: '@smoke' }, async ({ page, customer, products }) => {
    const product = await products.firstInStock();
    await signIn(page, customer.email, customer.password);
    await addToCart(page, product.id);

    const checkout = new CheckoutPage(page);
    const invoiceNumber = await checkout.placeOrderAsCustomer();

    expect(invoiceNumber).toMatch(/^INV-\d+$/);
  });

  test('TC-CHK-002: A placed order is listed on the server', { tag: '@smoke' }, async ({ page, customer, products, invoices }) => {
    const product = await products.firstInStock();
    await signIn(page, customer.email, customer.password);
    await addToCart(page, product.id, 2);

    const invoiceNumber = await new CheckoutPage(page).placeOrderAsCustomer();

    const invoice = (await invoices.list()).data.find((item) => item.invoice_number === invoiceNumber);
    expect(invoice).toBeDefined();
    expect(invoice?.total).toBeCloseTo(product.price * 2, 2);
  });

  for (const [id, title, method, details] of payments) {
    test(`${id}: ${title}`, { tag: '@regression' }, async ({ page, customer, products }) => {
      const product = await products.firstInStock();
      await signIn(page, customer.email, customer.password);
      await addToCart(page, product.id);

      const invoiceNumber = await new CheckoutPage(page).placeOrderAsCustomer(method, details);

      expect(invoiceNumber).toMatch(/^INV-\d+$/);
    });
  }

  test('TC-CHK-013: The API rejects a number of installments that is not allowed', { tag: '@regression' }, async ({ carts, products, addresses, invoices }) => {
    knownDefect('BUG-CHK-004', 'POST /invoices accepts 5 installments although the page offers only 3, 6, 9 and 12');
    const product = await products.firstInStock();
    const address = await addresses.lookup('US', '90210', '42');
    const cartId = await carts.create();
    await carts.addItem(cartId, product.id, 1);
    const before = (await invoices.list()).total;

    const response = await invoices.create(invoiceRequest(address, cartId, 'buy-now-pay-later', { monthly_installments: '5' }));

    expect(response.status()).toBe(422);
    expect((await invoices.list()).total).toBe(before);
  });

  test('TC-CHK-014: Place an order through the API', { tag: '@regression' }, async ({ carts, products, addresses, invoices }) => {
    const product = await products.firstInStock();
    const address = await addresses.lookup('US', '90210', '42');
    const cartId = await carts.create();
    await carts.addItem(cartId, product.id, 1);

    const response = await invoices.create(invoiceRequest(address, cartId));

    expect(response.status()).toBe(201);
    const created = (await response.json()) as Invoice;
    const listed = (await invoices.list()).data.map((item) => item.invoice_number);
    expect(listed).toContain(created.invoice_number);
  });

  test('TC-CHK-015: Pay as a guest', { tag: '@regression' }, async ({ page, products }) => {
    const product = await products.firstInStock();
    await addToCart(page, product.id);

    const invoiceNumber = await new CheckoutPage(page).placeOrderAsGuest(`guest-${Date.now()}@example.com`);

    expect(invoiceNumber).toMatch(/^INV-\d+$/);
  });

  test('TC-CHK-016: An order placed after a guest order is listed for the customer', { tag: '@regression' }, async ({ page, customer, products, invoices }) => {
    knownDefect('BUG-CHK-003', 'After a guest order, the next order of a logged-in customer is placed as a guest and is missing from the customer invoices');
    const product = await products.firstInStock();
    await addToCart(page, product.id);
    await new CheckoutPage(page).placeOrderAsGuest(`guest-${Date.now()}@example.com`);

    await signIn(page, customer.email, customer.password);
    await addToCart(page, product.id);
    const invoiceNumber = await new CheckoutPage(page).placeOrderAsCustomer();

    const listed = (await invoices.list()).data.map((item) => item.invoice_number);
    expect(listed).toContain(invoiceNumber);
  });
});