# BUG-REG-006: The API accepts a Dutch postal code without letters

| Field | Value |
| --- | --- |
| ID | BUG-REG-006 |
| Area | Registration (API) |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-REG-020 |
| Former candidate | FND-12 |
| Environment | Toolshop sprint5 API at http://localhost:8091, local Docker, images pinned in `ci/docker-compose.pinned.yml` |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

`POST /users/register` accepts the postal code `1011` for the Netherlands, where the expected format is four digits and two letters.

## Steps to reproduce

1. Send `POST /users/register` with valid customer data, country `NL` and postal code `1011AB`.
2. Send it again with a new email address and postal code `1011`.

## Expected result

The first request returns 201. The second returns 422 with "The postal code format is not valid for the selected country."

## Actual result

Both requests return 201, and `1011` is saved.

## Likely cause

The running API image does not contain the postal code format check: `StoreCustomer.php` in the container has no reference to `PostcodeFormat`, although the source at commit d397d9c6 does.

## Evidence

Status and postal code from the two responses (other fields left out):

```
1011AB 201 ... "country":"NL","postal_code":"1011AB"
1011   201 ... "country":"NL","postal_code":"1011"
```

Both requests return HTTP 201 and the address is saved:

![Terminal output showing HTTP 201 for 1011AB and 1011](img/BUG-REG-006.png)