# Test Cases: Shopping Cart (FT-04)

## How to read this file

| Term | Meaning |
| --- | --- |
| Level | Where the test runs: `UI` (browser only), `API` (HTTP requests only) or `Hybrid` (the cart is checked in the browser and through the API) |
| Priority | High (main flow), Medium (boundaries and edge cases), Low (cosmetic issues) |
| Auto | `Yes` = automated with Playwright. `No` = not automated, the reason is given in brackets |
| FND-nn | Defect candidate: a possible bug found during exploration and not yet confirmed. The test checks the expected behavior, so it is expected to fail while the defect exists. See Section 10 of the test plan |
| Feature | Feature ID from the test plan (FT-04 = Shopping cart) |

Expected results come from the validation rules in the application source and from the behavior seen during exploration (2026-12-11).

## Test data

| Field | Value |
| --- | --- |
| Product A | Combination Pliers (seed data, unit price 14.15, so 2 items cost 28.30) |
| Product B | Any other product, chosen from GET /products at run time |
| Quantity limit | 99 items of one product |
| Browser context | A new browser context for every test, so the cart is always empty at the start |

## Test cases

| ID | Title | Level | Priority | Auto | Precondition | Steps | Expected result | Feature |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-CART-001 | Add a product from the product page | UI | High | Yes | Empty cart | 1. Open the page of Product A. 2. Click Add to cart. 3. Open the cart. | The cart icon shows 1 and the cart lists Product A with quantity 1 | FT-04 |
| TC-CART-002 | Add a product through the API | API | High | Yes | None | 1. Send POST /carts to create a cart. 2. Add Product A to the cart through the API. 3. Send GET for the cart. | The cart contains Product A with quantity 1 | FT-04 |
| TC-CART-003 | A product added in the browser is in the cart on the server | Hybrid | High | Yes | Empty cart | 1. Add Product A in the browser. 2. Read the cart id stored by the page. 3. Send GET for that cart. | The cart on the server contains Product A with quantity 1 | FT-04 |
| TC-CART-004 | The line total follows the quantity | UI | High | Yes | Product A is in the cart | 1. Open the cart. 2. Change the quantity to 2 and press Enter. | The line total is 28.30 | FT-04 |
| TC-CART-005 | The cart total is the sum of all lines | UI | High | Yes | Product A and Product B are in the cart | 1. Open the cart. 2. Read the line totals and the cart total. | The cart total equals the sum of the line totals | FT-04 |
| TC-CART-006 | Remove a product from the cart | UI | High | Yes | Product A and Product B are in the cart | 1. Open the cart. 2. Click the remove icon of Product A. | Only Product B stays in the cart and the total is updated | FT-04 |
| TC-CART-007 | An empty cart shows a message | UI | Medium | Yes | Product A is in the cart | 1. Open the cart. 2. Remove Product A. | The cart shows that it is empty and the Proceed to checkout button is not available | FT-04 |
| TC-CART-008 | Adding the same product twice increases the quantity | UI | Medium | Yes | Empty cart | 1. Add Product A from its page. 2. Add Product A again. 3. Open the cart. | The cart has one line for Product A with quantity 2 | FT-04 |
| TC-CART-009 | A quantity of zero or less is not accepted | UI | Medium | Yes | Product A is in the cart | 1. Open the cart. 2. Enter the quantity `0`, then `-1`, and press Enter. | The quantity does not become 0 or negative | FT-04 |
| TC-CART-010 | The cart page does not accept more than 99 items of one product | UI | Medium | Yes | Product A is in the cart | 1. Open the cart. 2. Enter the quantity `100` and press Enter. | The quantity is not 100: it is refused or reduced to 99 | FT-04 |
| TC-CART-011 | The API does not accept more than 99 items of one product | API | Medium | Yes | A cart exists (created through the API) | 1. Add Product A with quantity 100 through the API. | Response 422 and the cart stays unchanged | FT-04 |
| TC-CART-012 | The limit of 99 also applies when adding from the product page | UI | Medium | Yes (known defect FND-08) | Product A is in stock and the cart is empty | 1. Open the page of Product A, set the quantity to 99 and click Add to cart. 2. Click Add to cart once more. 3. Open the cart. | The quantity stays 99 on the server and in the cart, and a message says that at most 99 can be ordered | FT-04 |
| TC-CART-013 | The cart is kept after the page is reloaded | UI | Medium | Yes | Product A is in the cart | 1. Reload the page. 2. Open the cart. | Product A is still in the cart with the same quantity | FT-04 |
| TC-CART-014 | The cart total is correct for a larger quantity | Hybrid | Medium | Yes | A cart with Product A, quantity 5, is created through the API | 1. Open the same cart in the browser. 2. Read the line total. | The line total is 5 times the unit price returned by the API | FT-04 |