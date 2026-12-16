# Test Plan: Toolshop Hybrid UI and API

| Field | Value |
| --- | --- |
| Project | qa-hybrid-playwright |
| Story | PROJECT-37 |
| Application under test | Toolshop 5.0 (sprint5), running locally with Docker |
| Status | Draft |
| Last updated | 2026-12-15 |

## 1. Introduction

Toolshop is an open-source demo web shop for practicing software testing (testsmith-io/practice-software-testing). It has an Angular user interface and a REST API with Swagger documentation.

This plan describes how the main customer flows will be tested through both layers and automated with Playwright.

Expected results come from the user stories in the application repository, the Swagger documentation and the validation rules in the source code. The user story for registration contains the login scenarios, so registration rules are taken from the source code.

## 2. Objectives

- Verify the main customer flows: register, log in, find a product, add it to the cart, check out.
- Verify that the UI and the API agree on the same data (products, prices, cart contents, orders).
- Use the API to prepare test data, so that UI tests stay short and independent.
- Build an automated suite with page objects for the UI and a small API client, and run it in CI.

## 3. Scope

### 3.1 In scope

- Functional testing of the features in Section 4, through the UI (desktop Chromium) and the API.
- Positive, negative and boundary tests.

### 3.2 Out of scope

- Admin area, favorites, rentals, product comparison, contact form, chat widget, reports.
- Performance and security testing (separate projects).
- Mobile, responsive, accessibility and localization testing.
- Real payment processing (only fake data is used).

## 4. Features

| ID | Feature | UI | API | Priority |
| --- | --- | --- | --- | --- |
| FT-01 | Registration | /auth/register | POST /users/register | High |
| FT-02 | Login and logout | /auth/login | POST /users/login, GET /users/logout, GET /users/me | High |
| FT-03 | Product search, filter and sort | / | GET /products, GET /products/search | High |
| FT-04 | Shopping cart | product page, /checkout | /carts | High |
| FT-05 | Checkout and payment | /checkout | POST /payment/check, POST /invoices | High |

## 5. Test Approach

### 5.1 Levels

| Level | Purpose |
| --- | --- |
| API | Rules, error responses and boundaries |
| UI | What the customer sees and can do |
| Hybrid | Prepare data through the API, verify in the UI, or compare both |

### 5.2 Test case design

- Test cases are written in docs/test-cases with IDs TC-<AREA>-<nnn>.
- Techniques: equivalence partitioning, boundary values, negative testing, state checks.
- Each case has a Level (API, UI, Hybrid), a Priority, an Auto column and a feature ID.
- Auto is Yes by default. Auto is No only when a machine cannot judge the result (for example visual layout), and the reason is written in brackets.

### 5.3 Automation

- Stack: Playwright, TypeScript, page objects for the UI and a small API client.
- Test names follow "TC-<AREA>-<nnn>: description", tagged @smoke (critical path) or @regression (full suite).
- Each test is independent and does not rely on data left by another test.
- Tests read product data at run time and check relationships, not hard-coded values.
- No fixed waits: use Playwright auto-waiting and web-first assertions. The only exception is a one-second wait before the second Confirm in checkout (see OBS-06), because the page gives no signal that it is ready.
- Reporting: Playwright HTML report, published from CI.

### 5.4 Defect handling

| Class | ID | Meaning |
| --- | --- | --- |
| Defect candidate | FND-nn | Possible bug, not yet confirmed. FND-01 to FND-14 are now confirmed bugs (Section 10.1) |
| Observation | OBS-nn | Notable behavior, probably intended |
| Confirmed bug | BUG-<area>-nnn | Reproduced in a fresh session and different from a stated expected result |

Defect candidates are automated like any other case. The test checks the expected behavior and is marked as an expected failure in Playwright, with the FND ID in its annotation. When the candidate is confirmed, the annotation changes to the BUG ID and a bug report is written in docs/bug-reports. If it cannot be reproduced, the mark is removed and the test must pass. If a marked test passes unexpectedly, Playwright reports a failure, so the mark is reviewed.

| Severity | Meaning |
| --- | --- |
| Major | A customer cannot do something that is allowed, can do something that a limit forbids, or an order or payment is wrong or lost |
| Minor | A wrong format is accepted, a message is wrong or missing, or the display is inconsistent |

## 6. Test Environment

| Item | Value |
| --- | --- |
| UI | http://localhost:4200 |
| API | http://localhost:8091 |
| Setup | docker-compose.prod.yml of the application repository, then database migration and seed |
| Operating system | Windows 10 |
| Browser | Chromium |
| IDE | Visual Studio Code |
| CI | GitHub Actions |

## 7. Test Data

- Only fake data is used.
- Tests create their own customer accounts at run time with unique example.com emails and generated passwords. No passwords are committed.
- The database can be reset with the migrate and seed command.

## 8. Risks and Mitigation

| Risk | Mitigation |
| --- | --- |
| A customer account is locked after 3 failed logins | Failed login tests use their own new account |
| Passwords must be 8+ characters with upper and lower case, a number and a symbol, and must not be a known leaked password | Generate a random strong password for each account |
| The API returned HTTP 500 on first setup because laravel.log was owned by root | Run chown -R www-data:www-data storage as root after seeding |
| Swagger selects the public server by default | Select the local server before sending requests |
| Prebuilt images can change over time | Record the date of each result |
| Guest checkout data stays in the browser session after login, so later orders are saved as guest orders | Use a new browser context for every test, and do not mix guest and logged-in checkout in one context (only TC-CHK-016 does, on purpose, to test FND-11) |
| Orders reduce the stock, so a product can sell out after many runs | Tests pick a product that is in stock at run time; reseed the database if no product is left |

## 9. Entry and Exit Criteria

Entry: the UI and API respond locally and the database is seeded.

Exit: all planned High priority cases are executed, every failure is classified, confirmed bugs have reports and the test report is generated.

## 10. Findings

Source: exploratory session on the local Toolshop, 2026-12-11 to 2026-12-12 (64 checks in five groups: registration, login, product search, cart, checkout). Expected results come from the validation rules in the application source and the Swagger documentation. Defect candidates are not confirmed yet: each one is reproduced in a fresh browser session before a bug report is written.

### 10.1 Confirmed bugs

All 14 defect candidates were reproduced on 2026-12-16. Each has a report in docs/bug-reports.

| Bug report | Former ID | Feature | Observed behavior | Expected |
| --- | --- | --- | --- | --- |
| [BUG-REG-001](../bug-reports/BUG-REG-001.md) | FND-01 | FT-01 | Password shorter than 8 characters shows "Password must be minimal 6 characters long." | The message matches the rule (at least 8 characters) |
| [BUG-REG-002](../bug-reports/BUG-REG-002.md) | FND-02 | FT-01 | Passwords `abcdefgh` and `Abcdefg1` show "Password can not include invalid characters." although they contain no invalid character | The message names the missing requirement (uppercase, number or symbol) |
| [BUG-REG-003](../bug-reports/BUG-REG-003.md) | FND-03 | FT-01 | A customer older than 75 can register. The real limit is 93: born 1933-01-01 is rejected, 1934-01-01 is accepted | Customers older than 75 are rejected |
| [BUG-REG-004](../bug-reports/BUG-REG-004.md) | FND-04 | FT-01 | Postal code `902` is accepted for country US and shown in the profile | A US postal code has 5 digits |
| [BUG-REG-005](../bug-reports/BUG-REG-005.md) | FND-05 | FT-01 | A date of birth exactly 18 years ago (2008-12-11 on 2026-12-11) is rejected with "Customer must be 18 years old." | A customer who is 18 today can register |
| [BUG-PROD-001](../bug-reports/BUG-PROD-001.md) | FND-06 | FT-03 | A search shorter than 3 characters (`ha`, `!!`) sends no request and shows no message; the list does not change | A clear result or a "no products found" message |
| [BUG-PROD-002](../bug-reports/BUG-PROD-002.md) | FND-07 | FT-03 | On page 5, after a sort change, the list returns to page 1 but the pagination still marks page 5 as selected (confirmed for the sort change on 2026-12-15; a filter change was not checked) | The pagination marks the page that the list shows |
| [BUG-CART-001](../bug-reports/BUG-CART-001.md) | FND-08 | FT-04 | Adding 99 items, then one more from the product page, makes the cart 100 with no message; the product page limits the quantity to 99 | The limit of 99 holds on every path |
| [BUG-CHK-001](../bug-reports/BUG-CHK-001.md) | FND-09 | FT-05 | An invalid card holder name (`Test123`) disables Confirm and shows an empty red error box | The box explains what is wrong |
| [BUG-CHK-002](../bug-reports/BUG-CHK-002.md) | FND-10 | FT-05 | The page cuts a 17-character gift card number to 16 and the payment succeeds; a 15-character number is rejected; the API rejects 17 characters with 422 | Exactly 16 characters are required, so 17 characters are rejected instead of cut |
| [BUG-CHK-003](../bug-reports/BUG-CHK-003.md) | FND-11 | FT-05 | After a guest order, the next order placed by a signed-in customer in the same tab is missing from Invoices. An order from a new tab is listed | An order from a logged-in customer is saved to the customer's account |
| [BUG-REG-006](../bug-reports/BUG-REG-006.md) | FND-12 | FT-01 | The API accepts a postal code in the wrong format for the country: POST /users/register with country NL and postal code `1011` returns 201 (found while automating TC-REG-020, 2026-12-14) | The API rejects it with 422 and the message "The postal code format is not valid for the selected country." |
| [BUG-CHK-004](../bug-reports/BUG-CHK-004.md) | FND-13 | FT-05 | POST /invoices accepts payment details that the page never sends: 5 and 0 monthly installments (and even `abc`) return 201; the page offers only 3, 6, 9 and 12; POST /payment/check also accepts 5 and 0 (found while automating TC-CHK-013, 2026-12-15) | The API rejects a number of installments that is not offered, with 422 |
| [BUG-CHK-005](../bug-reports/BUG-CHK-005.md) | FND-14 | FT-05 | In the billing address step, clearing a required field (for example the city) only disables Continue; no message says which field is required (found while automating TC-CHK-017, 2026-12-15) | A message names the missing field |

### 10.2 Observations

| ID | Feature | Observed behavior |
| --- | --- | --- |
| OBS-01 | FT-02 | A logged-in customer can still open /auth/login. |
| OBS-02 | FT-03 | After a search, the search box does not keep the keyword; the page shows "Searched for: ..." instead. |
| OBS-03 | FT-03 | After a search with special characters, the X button clears the box but the list does not return to the default list. |
| OBS-04 | FT-04, FT-05 | After typing a new quantity in the cart without pressing Enter, the line total changes but the cart total does not. The final invoice shows the new quantity. The checkout has no step to review the total before the order is placed, and an order cannot be cancelled after it is placed. |
| OBS-05 | FT-04, FT-05 | Every order reduces the stock. A product that sells out has a disabled quantity field and Add to cart. Automated tests pick a product that is in stock instead of a fixed one. |
| OBS-06 | FT-05 | The billing form is filled with the address from the customer profile a moment after it opens, which can replace what was typed (house number lost, Continue disabled). An order placed less than about a second after the payment check is sent with the profile address and refused with 422; after one second it is sent with the typed address. |

### 10.3 Items to verify again

- Whether Bank transfer, Credit card and Gift card orders are saved correctly in Invoices when no guest checkout was started.