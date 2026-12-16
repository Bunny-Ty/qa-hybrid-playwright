import { test, expect } from '../src/fixtures/test';
import { ProductsPage } from '../src/pages/products-page';
import { knownDefect } from '../src/support/known-defect';

test.describe('Product search, filter and sort', () => {
  test('TC-PROD-001: Search by keyword shows matching products', { tag: '@smoke' }, async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.open();
    await productsPage.search('Pliers');

    await expect(productsPage.searchCaption).toContainText('Pliers');
    await expect(productsPage.names.filter({ hasText: 'Combination Pliers' }).first()).toBeVisible();
  });

  test('TC-PROD-002: Search through the API', { tag: '@smoke' }, async ({ api }) => {
    const response = await api.get('/products/search', { q: 'Pliers' });
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.data.map((product: { name: string }) => product.name)).toContain('Combination Pliers');
  });

  test('TC-PROD-004: A keyword without results shows a clear message', { tag: '@regression' }, async ({ page }) => {
    const productsPage = new ProductsPage(page);

    await productsPage.open();
    await productsPage.search('zzzqqq');

    await expect(productsPage.noResults).toBeVisible();
    await expect(productsPage.names).toHaveCount(0);
  });

  test('TC-PROD-006: The product list in the browser matches the API', { tag: '@smoke' }, async ({ page, products }) => {
    const productsPage = new ProductsPage(page);

    const requestUrl = await productsPage.open();
    const expected = await products.listFrom(requestUrl);

    expect(expected.data.length).toBeGreaterThan(0);
    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));
  });

  test('TC-PROD-003: Search is not case sensitive', { tag: '@regression' }, async ({ page, products }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    const lowerCase = await products.listFrom(await productsPage.search('pliers'));
    const upperCase = await products.listFrom(await productsPage.search('PLIERS'));

    const lowerNames = lowerCase.data.map((product) => product.name);
    expect(lowerNames.length).toBeGreaterThan(0);
    expect(upperCase.data.map((product) => product.name)).toEqual(lowerNames);
    await expect(productsPage.names).toHaveText(lowerNames);
  });

  test('TC-PROD-005: A search shorter than 3 characters gives a clear result', { tag: '@regression' }, async ({ page, products }) => {
    knownDefect('BUG-PROD-001', 'a search shorter than 3 characters sends no request and shows no message');
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    await productsPage.searchWithoutWaiting('ha');
    const expected = await products.search('ha');

    if (expected.data.length === 0) {
      await expect(productsPage.noResults).toBeVisible();
    } else {
      await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));
    }
  });

  test('TC-PROD-007: Filter by category', { tag: '@regression' }, async ({ page, products }) => {
    const categoryId = (await products.list()).data[0].category.id;
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    const request = await productsPage.filterByCategory(categoryId);
    const expected = await products.listFrom(request);

    expect(request.params.by_category).toContain(categoryId);
    expect(expected.data.length).toBeGreaterThan(0);
    expect(expected.data.every((product) => product.category.id === categoryId)).toBe(true);
    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));
  });

  test('TC-PROD-008: Filter by brand', { tag: '@regression' }, async ({ page, products }) => {
    const brandId = (await products.list()).data[0].brand.id;
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    const request = await productsPage.filterByBrand(brandId);
    const expected = await products.listFrom(request);

    expect(request.params.by_brand).toContain(brandId);
    expect(expected.data.length).toBeGreaterThan(0);
    expect(expected.data.every((product) => product.brand.id === brandId)).toBe(true);
    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));
  });

  test('TC-PROD-009: Sort by price from low to high', { tag: '@regression' }, async ({ page, products }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    const request = await productsPage.sortBy('price,asc');
    const expected = await products.listFrom(request);
    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));

    const prices = (await productsPage.prices.allTextContents()).map((text) => Number(text.replace(/[^0-9.]/g, '')));
    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-PROD-010: Sort by name from A to Z', { tag: '@regression' }, async ({ page, products }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    const request = await productsPage.sortBy('name,asc');
    const expected = await products.listFrom(request);
    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));

    const names = (await productsPage.names.allTextContents()).map((name) => name.trim());
    expect(names.length).toBeGreaterThan(1);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('TC-PROD-011: The next page shows different products', { tag: '@regression' }, async ({ page, products }) => {
    const productsPage = new ProductsPage(page);
    await productsPage.open();
    await expect(productsPage.names.first()).toBeVisible();
    const firstPage = await productsPage.names.allTextContents();

    const request = await productsPage.goToPage(2);
    const expected = await products.listFrom(request);
    const expectedNames = expected.data.map((product) => product.name);

    expect(expectedNames.length).toBeGreaterThan(0);
    await expect(productsPage.names).toHaveText(expectedNames);
    expect(expectedNames).not.toEqual(firstPage.map((name) => name.trim()));
  });

  test('TC-PROD-012: Pages of the API list do not overlap', { tag: '@regression' }, async ({ products }) => {
    const first = (await products.list({ page: '1' })).data.map((product) => product.name);
    const second = (await products.list({ page: '2' })).data.map((product) => product.name);

    expect(first.length).toBeGreaterThan(0);
    expect(second.length).toBeGreaterThan(0);
    expect(second.filter((name) => first.includes(name))).toEqual([]);
  });

  test('TC-PROD-013: After a new sort the pagination matches the list', { tag: '@regression' }, async ({ page, products }) => {
    knownDefect('BUG-PROD-002', 'after changing the sort on page 5 the list returns to page 1 but the pagination still marks page 5');
    const productsPage = new ProductsPage(page);
    await productsPage.open();
    await productsPage.goToPage(5);

    const sorted = await productsPage.sortBy('price,asc');
    const expected = await products.list({ ...sorted.params, page: '1' });

    await expect(productsPage.names).toHaveText(expected.data.map((product) => product.name));
    await expect(page.locator('.page-item.active')).toHaveText(/^\s*1\s*$/);
  });

  test('TC-PROD-014: The product page matches the API', { tag: '@regression' }, async ({ page, products }) => {
    const first = (await products.list()).data[0];
    const detail = await products.getById(first.id);
    const productsPage = new ProductsPage(page);
    await productsPage.open();

    await page.getByTestId(`product-${first.id}`).click();

    await expect(page).toHaveURL(new RegExp(`/product/${first.id}$`));
    await expect(page.getByTestId('product-name')).toHaveText(detail.name);
    const priceText = (await page.getByTestId('unit-price').textContent()) ?? '';
    expect(Number(priceText.replace(/[^0-9.]/g, ''))).toBe(Number(detail.price));
    await expect(page.getByTestId('product-description')).toHaveText(detail.description);
  });
});