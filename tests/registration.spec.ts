import { test, expect } from '../src/fixtures/test';
import { buildCustomer } from '../src/data/customer';
import { dateYearsAgo } from '../src/data/dates';
import { LoginPage } from '../src/pages/login-page';
import { RegisterPage } from '../src/pages/register-page';
import { knownDefect } from '../src/support/known-defect';

test.describe('Registration', () => {
  test('TC-REG-001: Register with valid data', { tag: '@smoke' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer());
    await registerPage.submit();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-REG-002: Register with valid data through the API', { tag: '@smoke' }, async ({ api }) => {
    const customer = buildCustomer();

    const response = await api.post('/users/register', customer);
    const body = await response.json();

    expect(response.status()).toBe(201);
    expect(body.email).toBe(customer.email);
    expect(body).not.toHaveProperty('password');
  });

  test('TC-REG-003: A registered customer can log in', { tag: '@smoke' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(customer.email, customer.password);

    await expect(page).toHaveURL(/\/account/);
  });

  test('TC-REG-005: An empty form shows a message for every required field', { tag: '@regression' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const expectedMessages: Record<string, string> = {
      'first-name': 'First name is required',
      'last-name': 'Last name is required',
      dob: 'Date of Birth is required',
      country: 'Country is required',
      postal_code: 'Postcode is required',
      house_number: 'House number is required',
      street: 'Street is required',
      city: 'City is required',
      state: 'State is required',
      phone: 'Phone is required.',
      email: 'Email is required',
      password: 'Password is required',
    };

    await registerPage.open();
    await registerPage.submit();

    for (const [field, message] of Object.entries(expectedMessages)) {
      await expect(registerPage.fieldError(field), `message for ${field}`).toContainText(message);
    }
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  for (const email of ['abc', 'abc@']) {
    test(`TC-REG-008: An email in a wrong format is rejected (${email.includes('@') ? 'no domain' : 'no at sign'})`, { tag: '@regression' }, async ({ page }) => {
      const registerPage = new RegisterPage(page);

      await registerPage.open();
      await registerPage.fillForm(buildCustomer({ email }));
      await registerPage.submit();

      await expect(registerPage.fieldError('email')).toContainText('Email format is invalid');
      await expect(page).toHaveURL(/\/auth\/register/);
    });
  }

  test('TC-REG-009: A password shorter than 8 characters shows the right message', { tag: '@regression' }, async ({ page }) => {
    knownDefect('BUG-REG-001', 'the message says 6 characters instead of 8');
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ password: 'abc' }));
    await registerPage.submit();

    await expect(registerPage.fieldError('password')).toContainText('8');
  });

  for (const password of ['abcdefgh', 'Abcdefg1']) {
    test(`TC-REG-010: A password missing a requirement shows the missing requirement (${password})`, { tag: '@regression' }, async ({ page }) => {
      knownDefect('BUG-REG-002', 'the message says "invalid characters" instead of naming the missing requirement');
      const registerPage = new RegisterPage(page);

      await registerPage.open();
      await registerPage.fillForm(buildCustomer({ password }));
      await registerPage.submit();

      await expect(registerPage.fieldError('password')).toBeVisible();
      await expect(registerPage.fieldError('password')).not.toContainText('invalid characters');
    });
  }

  test('TC-REG-011: A weak password is rejected by the API', { tag: '@regression' }, async ({ api }) => {
    const response = await api.post('/users/register', buildCustomer({ password: 'abcdefgh' }));

    expect(response.status()).toBe(422);
  });

  const underageDates: Record<string, string> = {
    'less than 18 years ago': dateYearsAgo(18, 1),
    'in the future': dateYearsAgo(-1),
  };
  for (const [label, dob] of Object.entries(underageDates)) {
    test(`TC-REG-012: A customer under 18 is rejected (${label})`, { tag: '@regression' }, async ({ page }) => {
      const registerPage = new RegisterPage(page);

      await registerPage.open();
      await registerPage.fillForm(buildCustomer({ dob }));
      await registerPage.submit();

      await expect(page.getByText('Customer must be 18 years old.')).toBeVisible();
      await expect(page).toHaveURL(/\/auth\/register/);
    });
  }

  test('TC-REG-013: A customer who is exactly 18 today can register', { tag: '@regression' }, async ({ page }) => {
    knownDefect('BUG-REG-005', 'a customer who is exactly 18 is rejected');
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ dob: dateYearsAgo(18) }));
    await registerPage.submit();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-REG-014: A customer older than 75 is rejected', { tag: '@regression' }, async ({ api }) => {
    knownDefect('BUG-REG-003', 'a customer who is 77 years old can register');

    const response = await api.post('/users/register', buildCustomer({ dob: dateYearsAgo(77) }));

    expect(response.status()).toBe(422);
  });

  test('TC-REG-015: A customer aged 96 is rejected', { tag: '@regression' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ dob: dateYearsAgo(96) }));
    await registerPage.submit();

    await expect(page.getByText('Customer must be younger than 75 years old.')).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  const customerIn = (address: Partial<ReturnType<typeof buildCustomer>['address']>) => {
    const base = buildCustomer();
    return { ...base, address: { ...base.address, ...address } };
  };

  test('TC-REG-004: Registered data is shown in the profile', { tag: '@regression' }, async ({ page, customer }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(customer.email, customer.password);
    await expect(page).toHaveURL(/\/account/);
    await page.goto('/account/profile');

    await expect(page.getByTestId('first-name')).toHaveValue(customer.first_name);
    await expect(page.getByTestId('last-name')).toHaveValue(customer.last_name);
    await expect(page.getByTestId('email')).toHaveValue(customer.email);
    await expect(page.getByTestId('phone')).toHaveValue(customer.phone);
    await expect(page.getByTestId('postal_code')).toHaveValue(customer.address.postal_code);
    await expect(page.getByTestId('country')).toHaveValue(customer.address.country);
  });

  test('TC-REG-006: An email that already exists is rejected', { tag: '@regression' }, async ({ page, customer }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ email: customer.email }));
    await registerPage.submit();

    await expect(page.getByText('A customer with this email address already exists.')).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  test('TC-REG-007: The same email in capital letters is rejected', { tag: '@regression' }, async ({ page, customer }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ email: customer.email.toUpperCase() }));
    await registerPage.submit();

    await expect(page.getByText('A customer with this email address already exists.')).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  test('TC-REG-016: Names longer than the limit are rejected', { tag: '@regression' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ first_name: 'A'.repeat(41), last_name: 'B'.repeat(21) }));
    await registerPage.submit();

    await expect(page.getByText('must not be greater than 40 characters')).toBeVisible();
    await expect(page.getByText('must not be greater than 20 characters')).toBeVisible();
  });

  test('TC-REG-017: Names at the limit are accepted', { tag: '@regression' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ first_name: 'A'.repeat(40), last_name: 'B'.repeat(20) }));
    await registerPage.submit();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-REG-018: A phone number with letters is rejected', { tag: '@regression' }, async ({ page }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillForm(buildCustomer({ phone: '01234abc89' }));
    await registerPage.submit();

    await expect(registerPage.fieldError('phone')).toContainText('Only numbers are allowed.');
  });

  test('TC-REG-019: A US postal code with fewer than 5 digits is rejected', { tag: '@regression' }, async ({ page, api }) => {
    knownDefect('BUG-REG-004', 'the US postal code 902 is accepted');
    const registerPage = new RegisterPage(page);
    const shortPostalCode = customerIn({ country: 'US', postal_code: '902' });

    await registerPage.open();
    await registerPage.fillForm(shortPostalCode, false);
    const registration = page.waitForResponse((response) => response.url().endsWith('/users/register') && response.request().method() === 'POST');
    await registerPage.submit();

    expect((await registration).status(), 'the customer must not be created').not.toBe(201);
  });

    test('TC-REG-020: The postal code format follows the selected country', { tag: '@regression' }, async ({ api }) => {
    knownDefect('BUG-REG-006', 'the API accepts the Dutch postal code 1011, which has the wrong format');
    const valid = await api.post('/users/register', customerIn({ country: 'NL', postal_code: '1011AB' }));
    const invalid = await api.post('/users/register', customerIn({ country: 'NL', postal_code: '1011' }));

    expect(valid.status()).toBe(201);
    expect(invalid.status()).toBe(422);
    expect(await invalid.text()).toContain('The postal code format is not valid for the selected country.');
  });
});