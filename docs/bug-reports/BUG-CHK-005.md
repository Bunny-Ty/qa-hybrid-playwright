# BUG-CHK-005: No message says which billing address field is missing

| Field | Value |
| --- | --- |
| ID | BUG-CHK-005 |
| Area | Checkout |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-CHK-017 |
| Former candidate | FND-14 |
| Environment | Toolshop sprint5, UI v6.0.0, local Docker, Chrome incognito window on Windows 10, signed in as a test customer |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

When a required billing address field is cleared, the button is disabled but nothing tells the customer which field is missing.

## Steps to reproduce

1. In a new private window, sign in as a test customer and add a product to the cart.
2. Go through checkout to the **Billing Address** step and fill in all fields.
3. Clear the **City** field.
4. Click outside the field.

## Expected result

A message says that the city is required, and **Proceed to checkout** is disabled.

## Actual result

**Proceed to checkout** is disabled. No message is shown and the City field is not highlighted.

## Evidence

All fields are filled in and the button is enabled:

![Billing address with the button enabled](img/BUG-CHK-005-a.png)

After the city is cleared, the button is disabled with no message:

![Empty City field with a disabled button and no message](img/BUG-CHK-005-b.png)