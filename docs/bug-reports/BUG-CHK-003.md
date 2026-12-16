# BUG-CHK-003: After a guest order, a signed-in customer's order is missing from Invoices

| Field | Value |
| --- | --- |
| ID | BUG-CHK-003 |
| Area | Checkout |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-CHK-016 |
| Former candidate | FND-11 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

After placing a guest order, a customer who signs in on the same tab places an order that is not saved to their account.

## Steps to reproduce

1. In a new private window, add a product to the cart and check out with **Continue as Guest**, paying by **Cash on Delivery**. Click **Confirm** twice.
2. In the same tab, sign in as a test customer.
3. Add a product and check out, paying by **Cash on Delivery**. Click **Confirm** twice and note the invoice number.
4. Open **My invoices**.

## Expected result

The order placed while signed in is listed in the customer's invoices.

## Actual result

The order is confirmed with an invoice number (INV-2026000176 in this run), but it is not listed in **My invoices**.

## Additional check

In a new tab of the same private window, the next order (INV-2026000177) is listed in **My invoices**. INV-2026000176 is still missing.

## Likely cause

The guest details stay in session storage (`guestCheckout`) after sign-in, and the payment page adds them to any order while they are there (`payment.component.ts`).

## Evidence

The order placed while signed in is confirmed:

![Order confirmation INV-2026000176](img/BUG-CHK-003-a.png)

It is not in the customer's invoices:

![Empty invoice list](img/BUG-CHK-003-b.png)

An order placed from a new tab is listed, and the earlier one is still missing:

![Invoice list with only INV-2026000177](img/BUG-CHK-003-c.png)