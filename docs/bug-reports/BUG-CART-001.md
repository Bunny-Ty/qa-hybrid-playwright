# BUG-CART-001: Adding from the product page takes the cart above the limit of 99

| Field | Value |
| --- | --- |
| ID | BUG-CART-001 |
| Area | Cart |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-CART-012 |
| Former candidate | FND-08 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10, not signed in |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

The application limits an order to 99 of one product, but adding the same product a second time takes the cart to 100 without a warning.

## Steps to reproduce

1. Open `http://localhost:4200` in a new private window and open a product that is in stock (for example Claw Hammer).
2. Set the quantity to `99` and click **Add to cart**.
3. Set the quantity to `1` and click **Add to cart** again.
4. Open the cart.

## Expected result

The second add is refused with a message, and the cart stays at 99.

## Actual result

The second add shows "Product added to shopping cart." The cart holds 100 items, total $1,148.00.

## Evidence

The product page states the limit:

![Warning about at most 99 of this product](img/BUG-CART-001-a.png)

The second add is reported as successful:

![Success message and 100 items in the cart badge](img/BUG-CART-001-b.png)

The cart holds 100:

![Cart with quantity 100](img/BUG-CART-001-c.png)