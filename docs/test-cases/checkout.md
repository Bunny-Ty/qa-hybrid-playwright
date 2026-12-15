# Test Cases: Checkout and Payment (FT-05)

## How to read this file

| Term | Meaning |
| --- | --- |
| Level | Where the test runs: `UI` (browser only), `API` (HTTP requests only) or `Hybrid` (the order is placed in the browser and checked through the API, or the other way round) |
| Priority | High (main flow), Medium (payment rules and boundaries), Low (message text and cosmetic issues) |
| Auto | `Yes` = automated with Playwright. `No` = not automated, the reason is given in brackets |
| FND-nn | Defect candidate: a possible bug found during exploration and not yet confirmed. The test checks the expected behavior, so it is expected to fail while the defect exists. See Section 10 of the test plan |
| Feature | Feature ID from the test plan (FT-05 = Checkout and payment) |

Expected results come from the validation rules in the application source and from the behavior seen during exploration (2026-12-11).

## Test data

All values below are fake test data.

| Field | Value |
| --- | --- |
| Customer | A new customer is created through the API before each test (see login.md) |
| Product | 2 x Combination Pliers (cart total 28.30) |
| Bank transfer | Bank name `Test Bank`, account name `Test User`, account number `1234567890` |
| Credit card | Number `1111-2222-3333-4444`, expiration date one year after today, CVV `123`, holder name `Test User` |
| Gift card | Number `ABCD1234EFGH5678` (16 characters), code `1234` |
| Buy now pay later | 3 monthly installments |
| Browser context | A new browser context for every test, so guest and logged-in checkout are never mixed |

## Test cases

| ID | Title | Level | Priority | Auto | Precondition | Steps | Expected result | Feature |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-CHK-001 | Pay with cash on delivery | UI | High | Yes | A customer is logged in; the cart holds one product that is in stock | 1. Open the cart and click Proceed to checkout. 2. Enter country US, postal code 90210 and house number 42; the page fills in the rest. 3. Select Cash on Delivery, click Confirm to check the payment, then Confirm again to place the order. | The page shows "Thanks for your order" with an invoice number | FT-05 |
| TC-CHK-002 | A placed order is listed on the server | Hybrid | High | Yes | An order for 2 items of one product is placed in the browser as in TC-CHK-001 | 1. Send GET /invoices as the customer. | The new invoice is listed and its total is twice the price of the product | FT-05 |
| TC-CHK-003 | Pay by bank transfer | UI | High | Yes | A customer is logged in; the cart holds the product | 1. Go to the payment step. 2. Select Bank Transfer and enter the bank data. 3. Confirm. | A success message is shown | FT-05 |
| TC-CHK-004 | Pay by credit card | UI | High | Yes | A customer is logged in; the cart holds the product | 1. Go to the payment step. 2. Select Credit Card and enter the card data. 3. Confirm. | A success message is shown | FT-05 |
| TC-CHK-005 | Pay by gift card | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Go to the payment step. 2. Select Gift Card and enter the gift card number and code. 3. Confirm. | A success message is shown | FT-05 |
| TC-CHK-006 | Pay with buy now pay later | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Go to the payment step. 2. Select Buy Now Pay Later and choose 3 installments. 3. Confirm. | A success message is shown | FT-05 |
| TC-CHK-007 | A bank account number with letters is rejected | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Select Bank Transfer. 2. Enter an account number with letters. | Confirm is disabled and the message "Account number must be numeric." is shown | FT-05 |
| TC-CHK-008 | A credit card number in a wrong format is rejected | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Select Credit Card. 2. Enter the number `1111222233334444` without dashes. | Confirm is disabled and the message "Invalid card number format." is shown | FT-05 |
| TC-CHK-009 | An expired credit card is rejected | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Select Credit Card. 2. Enter an expiration date in the past. | Confirm is disabled and the message "Expiration date must be in the future." is shown | FT-05 |
| TC-CHK-010 | A card holder name with digits shows an explained error | UI | Low | Yes (known defect FND-09) | A customer is logged in; the cart holds the product | 1. Select Credit Card. 2. Enter the holder name `Test123`. | Confirm is disabled and the error box explains what is wrong | FT-05 |
| TC-CHK-011 | A gift card number with 15 characters is rejected | UI | Medium | Yes | A customer is logged in; the cart holds the product | 1. Select Gift Card. 2. Enter a number of 15 characters and the code. | Confirm is disabled and the message says that exactly 16 letters and/or digits are required | FT-05 |
| TC-CHK-012 | A gift card number with 17 characters is rejected | UI | Medium | Yes (known defect FND-10) | A customer is logged in; the cart holds the product | 1. Select Gift Card. 2. Enter a number of 17 characters and the code. | Confirm is disabled and a message says that exactly 16 letters and/or digits are required | FT-05 |
| TC-CHK-013 | The API rejects a number of installments that is not allowed | API | Medium | Yes (known defect FND-13) | A customer is logged in and has a cart with the product | 1. Look up an address with GET /postcode-lookup (US, 90210, 42). 2. Send POST /invoices with that address, Buy Now Pay Later and 5 installments. | Response 422 and no invoice is created | FT-05 |
| TC-CHK-014 | Place an order through the API | API | High | Yes | A customer is logged in and has a cart with the product | 1. Send POST /invoices with the cart and cash on delivery. 2. Send GET /invoices. | The first response is 201 and the invoice is listed | FT-05 |
| TC-CHK-015 | A guest can place an order | UI | Medium | Yes | Not logged in; the cart holds the product | 1. Click Proceed to checkout. 2. Click Continue as guest and fill in the guest data. 3. Pay with cash on delivery. | A success message is shown | FT-05 |
| TC-CHK-016 | An order placed after a guest order is saved to the customer account | Hybrid | High | Yes (known defect FND-11) | A customer exists (created through the API) | 1. In one browser context, place a guest order. 2. In the same context, log in as the customer and place an order. 3. Send GET /invoices as the customer. | The second order is listed in the customer's invoices | FT-05 |
| TC-CHK-017 | Required billing address fields show a message | UI | Medium | Yes (known defect FND-14) | A customer is logged in; the cart holds the product | 1. Go to the billing address step. 2. Clear the city. | Continue is disabled and a message says that the field is required | FT-05 |