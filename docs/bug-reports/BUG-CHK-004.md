# BUG-CHK-004: The API creates an invoice with an invalid number of installments

| Field | Value |
| --- | --- |
| ID | BUG-CHK-004 |
| Area | Checkout (API) |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-CHK-013 |
| Former candidate | FND-13 |
| Environment | Toolshop sprint5 API at http://localhost:8091, local Docker, images pinned in `ci/docker-compose.pinned.yml` |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

`POST /invoices` accepts any number of monthly installments for Buy Now Pay Later, including `0` and text. The page offers only 3, 6, 9 and 12.

## Steps to reproduce

1. Register a test customer and sign in through the API.
2. Create a cart and add a product that is in stock.
3. Send `POST /invoices` with `payment_method` set to `buy-now-pay-later` and `payment_details.monthly_installments` set to `5`.
4. Repeat with a new cart for the values `0` and `abc`.

## Expected result

Each request is rejected with 422 and no invoice is created.

## Actual result

All three requests return 201 and create an invoice (INV-2026000181, 182 and 183 in this run).

## Likely cause

The invoice request validation (`StoreInvoice.php`) has no rule for `monthly_installments`.

## Evidence

![Terminal output showing HTTP 201 for 5, 0 and abc](img/BUG-CHK-004.png)