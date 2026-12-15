# Test Cases: Product Search, Filter and Sort (FT-03)

## How to read this file

| Term | Meaning |
| --- | --- |
| Level | Where the test runs: `UI` (browser only), `API` (HTTP requests only) or `Hybrid` (the browser result is compared with the API result) |
| Priority | High (main flow), Medium (filters, sorting and boundaries), Low (cosmetic issues) |
| Auto | `Yes` = automated with Playwright. `No` = not automated, the reason is given in brackets |
| FND-nn | Defect candidate: a possible bug found during exploration and not yet confirmed. The test checks the expected behavior, so it is expected to fail while the defect exists. See Section 10 of the test plan |
| Feature | Feature ID from the test plan (FT-03 = Product search, filter and sort) |

Expected results come from the behavior seen during exploration (2026-12-11) and from the API documentation (Swagger). Product data is the seed data of the application, which does not change between runs.

## Test data

| Field | Value |
| --- | --- |
| Search keyword with results | `Pliers` (the seed data contains "Combination Pliers") |
| Search keyword without results | A random string such as `zzzqqq` |
| Special characters | `!!` |
| Category and brand | Taken from the API at run time (GET /categories and GET /brands), so the tests do not depend on a fixed name |

## Test cases

| ID | Title | Level | Priority | Auto | Precondition | Steps | Expected result | Feature |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-PROD-001 | Search by keyword shows matching products | UI | High | Yes | None | 1. Open the home page. 2. Enter `Pliers` in the search box. 3. Click Search. | The page shows "Searched for: Pliers" and the list contains "Combination Pliers" | FT-03 |
| TC-PROD-002 | Search through the API | API | High | Yes | None | 1. Send GET /products/search with the query `Pliers`. | Response 200 and the result contains "Combination Pliers" | FT-03 |
| TC-PROD-003 | Search is not case sensitive | UI | Medium | Yes | None | 1. Search for `pliers`. 2. Search for `PLIERS`. | Both searches show the same products | FT-03 |
| TC-PROD-004 | A keyword without results shows a clear message | UI | Medium | Yes | None | 1. Search for `zzzqqq`. | The page shows that no products were found and the list is empty | FT-03 |
| TC-PROD-005 | A search with special characters gives a clear result | UI | Medium | Yes (known defect FND-06) | None | 1. Search for `!!`. | The page shows the results for `!!` or the "no products found" message, not the previous list | FT-03 |
| TC-PROD-006 | The product list in the browser matches the API | Hybrid | High | Yes | None | 1. Send GET /products and read the product names of page 1. 2. Open the home page. 3. Read the product names shown. | The names and their order are the same | FT-03 |
| TC-PROD-007 | Filter by category | Hybrid | High | Yes | A category is chosen from the API | 1. Open the home page. 2. Select the category in the filter panel. 3. Compare the list with GET /products filtered by the same category. | The browser shows the same products as the API | FT-03 |
| TC-PROD-008 | Filter by brand | Hybrid | Medium | Yes | A brand is chosen from the API | 1. Open the home page. 2. Select the brand in the filter panel. 3. Compare the list with GET /products filtered by the same brand. | The browser shows the same products as the API | FT-03 |
| TC-PROD-009 | Sort by price from low to high | UI | Medium | Yes | None | 1. Open the home page. 2. Select the sort option for price from low to high. | The prices on the page go from the lowest to the highest | FT-03 |
| TC-PROD-010 | Sort by name from A to Z | UI | Medium | Yes | None | 1. Open the home page. 2. Select the sort option for name from A to Z. | The names on the page are in alphabetical order | FT-03 |
| TC-PROD-011 | The next page shows different products | UI | Medium | Yes | None | 1. Open the home page and note the products. 2. Click page 2. | The products on page 2 are different from page 1 | FT-03 |
| TC-PROD-012 | The API returns different products for each page | API | Medium | Yes | None | 1. Send GET /products for page 1. 2. Send GET /products for page 2. | Both responses are 200 and no product appears on both pages | FT-03 |
| TC-PROD-013 | The pagination matches the list after the sort is changed | UI | Medium | Yes (known defect FND-07) | None | 1. Open page 5. 2. Change the sort option. | The list shows page 1 of the new sort and the pagination marks page 1 | FT-03 |
| TC-PROD-014 | The product detail matches the API | Hybrid | High | Yes | A product is chosen from the API | 1. Click the product in the list. 2. Read its name, price and description on the detail page. | The name, price and description are the same as in GET /products/{id} | FT-03 |