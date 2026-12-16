# BUG-CHK-001: A card holder name with digits gives an empty error box

| Field | Value |
| --- | --- |
| ID | BUG-CHK-001 |
| Area | Checkout |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-CHK-010 |
| Former candidate | FND-09 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10, signed in as a test customer |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

When the card holder name contains digits, the Confirm button is disabled and an empty red box appears. Nothing says what is wrong.

## Steps to reproduce

1. In a new private window, sign in as a test customer and put one product in the cart.
2. Go through checkout to the **Payment** step and choose **Credit Card**.
3. Enter card number `1111-1111-1111-1111`, expiration date `12/2028` and CVV `123`.
4. Enter the card holder name `Test123`.
5. For comparison, change the name to `Test`.

## Expected result

A message says why the name is not accepted.

## Actual result

With `Test123` the red box is empty and **Confirm** is disabled. With `Test` the box disappears and **Confirm** is enabled.

## Evidence

`Test123`:

![Empty red box and disabled Confirm button](img/BUG-CHK-001-a.png)

`Test`:

![Confirm enabled without the red box](img/BUG-CHK-001-b.png)