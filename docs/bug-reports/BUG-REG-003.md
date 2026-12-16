# BUG-REG-003: Maximum age rule lets a 92-year-old register

| Field | Value |
| --- | --- |
| ID | BUG-REG-003 |
| Area | Registration |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-REG-014 |
| Former candidate | FND-03 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

The application says customers must be younger than 75, but a 92-year-old can register. The rejection starts only at about 93.

## Steps to reproduce

1. Open `http://localhost:4200/auth/register` in a new private window.
2. Fill the form with valid data and the date of birth `1933-01-01` (93 years old).
3. Click **Register**.
4. Change the date of birth to `1934-01-01` (92 years old) and use another email address.
5. Click **Register**.

## Expected result

Both attempts are rejected with "Customer must be younger than 75 years old."

## Actual result

- `1933-01-01` is rejected with that message.
- `1934-01-01` is accepted. The customer can then log in.

## Likely cause

From reading the source (`sprint5/API/app/Http/Requests/Customer/StoreCustomer.php`): the same date object is reduced by 18 years and then by 75 more, so the limit becomes 93 years.

## Evidence

93 years old, rejected:

![Registration rejected for 1933-01-01](img/BUG-REG-003-a.png)

92 years old, form before sending:

![Registration form with 1934-01-01](img/BUG-REG-003-b.png)

The same customer logged in:

![Account page of the new customer](img/BUG-REG-003-c.png)