    import type { Page } from '@playwright/test';
    import { expect, test } from '../src/fixtures/test';
    import { CheckoutPage } from '../src/pages/checkout-page';
    import { addToCart } from '../src/support/add-to-cart';
    import { knownDefect } from '../src/support/known-defect';
    import { signIn } from '../src/support/sign-in';

    const year = new Date().getFullYear();
    const bank = { bank_name: 'Test Bank', account_name: 'Test User', account_number: '123456789' };
    const card = { credit_card_number: '1111-1111-1111-1111', expiration_date: `12/${year + 2}`, cvv: '123', card_holder_name: 'Test User' };
    const gift = { gift_card_number: 'ABCD1234EFGH5678', validation_code: '1234' };

    type Rejected = [id: string, title: string, method: string, details: Record<string, string>, message: string];

    const rejected: Rejected[] = [
    ['TC-CHK-007', 'A bank account number with letters is rejected', 'bank-transfer', { ...bank, account_number: 'ABC123' }, 'Account number must be numeric.'],
    ['TC-CHK-008', 'A credit card number without dashes is rejected', 'credit-card', { ...card, credit_card_number: '1111111111111111' }, 'Invalid card number format.'],
    ['TC-CHK-009', 'An expired credit card is rejected', 'credit-card', { ...card, expiration_date: `12/${year - 1}` }, 'Expiration date must be in the future.'],
    ['TC-CHK-011', 'A gift card number with 15 characters is rejected', 'gift-card', { ...gift, gift_card_number: 'ABCD1234EFGH567' }, 'exactly 16 letters and/or digits'],
    ];

    /** Signs in, puts a product in the cart and goes through the steps up to the payment step. */
    async function openPaymentStep(page: Page, email: string, password: string, productId: string): Promise<CheckoutPage> {
    await signIn(page, email, password);
    await addToCart(page, productId);
    const checkout = new CheckoutPage(page);
    await checkout.goToPayment();
    return checkout;
    }

    test.describe('Checkout payment validation', () => {
    for (const [id, title, method, details, message] of rejected) {
        test(`${id}: ${title}`, { tag: '@regression' }, async ({ page, customer, products }) => {
        const product = await products.firstInStock();
        const checkout = await openPaymentStep(page, customer.email, customer.password, product.id);

        await checkout.pay(method, details);

        await expect(checkout.confirmButton).toBeDisabled();
        await expect(checkout.errors).toContainText(message);
        });
    }

    test('TC-CHK-010: A card holder name with digits is rejected with a message', { tag: '@regression' }, async ({ page, customer, products }) => {
        knownDefect('BUG-CHK-001', 'A card holder name with digits disables Confirm but the red box stays empty');
        const product = await products.firstInStock();
        const checkout = await openPaymentStep(page, customer.email, customer.password, product.id);

        await checkout.pay('credit-card', { ...card, card_holder_name: 'Test123' });

        await expect(checkout.confirmButton).toBeDisabled();
        await expect(checkout.errors.first()).toHaveText(/\S/);
    });

    test('TC-CHK-012: A gift card number with 17 characters is rejected', { tag: '@regression' }, async ({ page, customer, products }) => {
        knownDefect('BUG-CHK-002', 'The page cuts a 17 character gift card number to 16 and accepts it');
        const product = await products.firstInStock();
        const checkout = await openPaymentStep(page, customer.email, customer.password, product.id);

        await checkout.pay('gift-card', { ...gift, gift_card_number: 'ABCD1234EFGH56789' });

        await expect(checkout.confirmButton).toBeDisabled();
    });

    test('TC-CHK-017: A missing required address field is explained', { tag: '@regression' }, async ({ page, customer, products }) => {
        knownDefect('BUG-CHK-005', 'Clearing the city only disables Continue, no message says that the field is required');
        const product = await products.firstInStock();
        await signIn(page, customer.email, customer.password);
        await addToCart(page, product.id);
        const checkout = new CheckoutPage(page);
        await checkout.startAsCustomer();
        await checkout.fillBillingAddress();

        await page.getByTestId('city').fill('');

        await expect(page.getByTestId('proceed-3')).toBeDisabled();
        await expect(checkout.errors.first()).toBeVisible();
    });
    });