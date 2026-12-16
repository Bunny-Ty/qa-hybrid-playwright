# BUG-REG-005: A customer who is exactly 18 today cannot register

| Field | Value |
| --- | --- |
| ID | BUG-REG-005 |
| Area | Registration |
| Status | Open |
| Severity | Major (proposed by the tester) |
| Test case | TC-REG-013 |
| Former candidate | FND-05 |
| Related | BUG-REG-003 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

A customer whose 18th birthday is today is rejected. A customer born one day earlier is accepted.

## Steps to reproduce

1. Open `http://localhost:4200/auth/register` in a new private window.
2. Fill the form with valid data and a date of birth exactly 18 years before today (`2008-12-16` on 2026-12-16).
3. Click **Register**.
4. Change the date of birth to one day earlier (`2008-12-15`), use another email address and click **Register**.

## Expected result

Both customers are accepted, because both are at least 18 years old.

## Actual result

- `2008-12-16` is rejected with "Customer must be 18 years old."
- `2008-12-15` is accepted. The customer can then log in.

## Likely cause

From reading the source (`sprint5/API/app/Http/Requests/Customer/StoreCustomer.php`): the rule is `before:` the date 18 years ago, which excludes that date itself.

## Evidence

Exactly 18, rejected:

![Registration rejected on the 18th birthday](img/BUG-REG-005-a.png)

Born one day earlier, registered:

![Profile of the customer born one day earlier](img/BUG-REG-005-b.png)