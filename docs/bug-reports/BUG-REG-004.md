# BUG-REG-004: A 3-digit US postal code is accepted

| Field | Value |
| --- | --- |
| ID | BUG-REG-004 |
| Area | Registration |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-REG-019 |
| Former candidate | FND-04 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

A customer can register with country US and the postal code `902`. The invalid code is saved in the profile.

## Steps to reproduce

1. Open `http://localhost:4200/auth/register` in a new private window.
2. Select the country United States and enter the postal code `902` and house number `42`.
3. If Street, City and State are not filled in automatically, enter them by hand.
4. Fill the other fields with valid data and click **Register**.
5. Log in with the new account and open **My profile**.

## Expected result

The postal code is rejected, because a US postal code has 5 digits. No customer is created.

## Actual result

The customer is created. The profile shows postal code `902` with country `US`.

## Evidence

![Profile with the 3-digit postal code](img/BUG-REG-004.png)