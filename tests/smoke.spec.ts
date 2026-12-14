import { test, expect } from '../src/fixtures/test';

test.describe('Framework smoke test', () => {
  test('API: the product list is available', { tag: '@smoke' }, async ({ products }) => {
    const page = await products.list();

    expect(page.data.length).toBeGreaterThan(0);
  });

  test('Hybrid: a customer registered through the API can log in', { tag: '@smoke' }, async ({ users, customer }) => {
    const login = await users.login(customer.email, customer.password);

    expect(login.access_token).toBeTruthy();
  });

  test('UI: the home page opens in the browser', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('app-root')).toBeAttached();
  });
});