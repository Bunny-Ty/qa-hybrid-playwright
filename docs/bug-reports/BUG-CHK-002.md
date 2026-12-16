# BUG-CHK-002: A 17-character gift card number is cut to 16 and accepted

| Field | Value |
| --- | --- |
| ID | BUG-CHK-002 |
| Area | Checkout |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-CHK-012 |
| Former candidate | FND-10 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10, signed in as a test customer |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

The gift card field silently drops the 17th character. The customer is not told, and the payment check succeeds with a number different from the one entered.

## Steps to reproduce

1. In a new private window, sign in as a test customer and put one product in the cart.
2. Go through checkout to the **Payment** step and choose **Gift Card**.
3. Paste the number `ABCD1234EFGH56789` (17 characters).
4. Enter the validation code `1234` and click **Confirm** once.

## Expected result

The number is rejected with a message that exactly 16 letters and/or digits are required.

## Actual result

The field holds `ABCD1234EFGH5678`, no message is shown, and the page says "Payment was successful".

## Evidence

After pasting the 17-character number, the field holds 16 characters and the payment check succeeds:

![Shortened gift card number and successful payment](img/BUG-CHK-002-b.png)