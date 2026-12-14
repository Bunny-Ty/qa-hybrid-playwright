import { test, expect } from '../src/fixtures/test';
import { uniqueEmail } from '../src/data/customer';
import { LoginPage } from '../src/pages/login-page';

const WRONG_PASSWORD = 'Wrong-pass1!';
const LOCKED_MESSAGE = 'Account locked, too many failed attempts. Please contact the administrator.';

test.describe('Login and logout', () => {
  test('TC-LOGIN-001: Log in with valid credentials', { tag: '@smoke' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(customer.email, customer.password);

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId('nav-menu')).toContainText(`${customer.first_name} ${customer.last_name}`);
  });

  test('TC-LOGIN-002: Log in through the API', { tag: '@smoke' }, async ({ api, customer }) => {
    const response = await api.post('/users/login', { email: customer.email, password: customer.password });
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.access_token).toBeTruthy();
  });

  test('TC-LOGIN-003: The token gives access to the customer profile', { tag: '@smoke' }, async ({ api, users, customer }) => {
    const { access_token } = await users.login(customer.email, customer.password);

    const response = await api.withToken(access_token).get('/users/me');
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.email).toBe(customer.email);
  });

  test('TC-LOGIN-004: A wrong password is rejected', { tag: '@regression' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(customer.email, WRONG_PASSWORD);

    await expect(loginPage.loginError).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-LOGIN-005: An unregistered email is rejected with the same message', { tag: '@regression' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(uniqueEmail(), customer.password);

    await expect(loginPage.loginError).toContainText('Invalid email or password');
  });

  test('TC-LOGIN-006: A wrong password is rejected by the API', { tag: '@regression' }, async ({ api, customer }) => {
    const response = await api.post('/users/login', { email: customer.email, password: WRONG_PASSWORD });

    expect(response.status()).toBe(401);
    expect(await response.text()).not.toContain('access_token');
  });

  test('TC-LOGIN-007: An empty form shows a message for each field', { tag: '@regression' }, async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.field('login-submit').click();

    await expect(loginPage.fieldError('email')).toContainText('Email is required');
    await expect(loginPage.fieldError('password')).toContainText('Password is required');
  });

  test('TC-LOGIN-008: An email in a wrong format is rejected', { tag: '@regression' }, async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login('abc', WRONG_PASSWORD);

    await expect(loginPage.fieldError('email')).toContainText('Email format is invalid');
  });

  test('TC-LOGIN-009: The account is locked after 3 failed attempts', { tag: '@regression' }, async ({ api, customer }) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      await api.post('/users/login', { email: customer.email, password: WRONG_PASSWORD });
    }

    const response = await api.post('/users/login', { email: customer.email, password: customer.password });

    expect(response.status()).toBe(423);
    expect(await response.text()).toContain(LOCKED_MESSAGE);
  });

  test('TC-LOGIN-010: A locked account cannot log in through the browser', { tag: '@regression' }, async ({ page, api, customer }) => {
    const loginPage = new LoginPage(page);
    for (let attempt = 0; attempt < 3; attempt++) {
      await api.post('/users/login', { email: customer.email, password: WRONG_PASSWORD });
    }

    await loginPage.open();
    await loginPage.login(customer.email, customer.password);

    await expect(page.getByText(LOCKED_MESSAGE)).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-LOGIN-011: Two failed attempts do not lock the account', { tag: '@regression' }, async ({ page, api, customer }) => {
    const loginPage = new LoginPage(page);
    for (let attempt = 0; attempt < 2; attempt++) {
      await api.post('/users/login', { email: customer.email, password: WRONG_PASSWORD });
    }

    await loginPage.open();
    await loginPage.login(customer.email, customer.password);

    await expect(page).toHaveURL(/\/account/);
  });

  test('TC-LOGIN-012: Log out', { tag: '@smoke' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(customer.email, customer.password);
    await expect(page).toHaveURL(/\/account/);

    await page.getByTestId('nav-menu').click();
    await page.getByTestId('nav-sign-out').click();

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
  });

  test('TC-LOGIN-013: The account page needs a login', { tag: '@regression' }, async ({ page }) => {
    await page.goto('/account');

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-LOGIN-014: The profile endpoint needs a token', { tag: '@regression' }, async ({ api }) => {
    const response = await api.get('/users/me');

    expect(response.status()).toBe(401);
  });

  test('TC-LOGIN-015: The password field hides the typed characters', { tag: '@regression' }, async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();

    await expect(loginPage.field('password')).toHaveAttribute('type', 'password');
  });
});