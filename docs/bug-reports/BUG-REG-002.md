# BUG-REG-002: Missing password requirement is reported as "invalid characters"

| Field | Value |
| --- | --- |
| ID | BUG-REG-002 |
| Area | Registration |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-REG-010 |
| Former candidate | FND-02 |
| Related | BUG-REG-001 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

When a password of 8 characters is missing a required character type, the error message says it includes invalid characters. It does not name the missing requirement.

## Steps to reproduce

1. Open `http://localhost:4200/auth/register` in a new private window.
2. Enter `abcdefgh` in the Password field.
3. Click **Register**.
4. Replace the password with `Abcdefg1` and click **Register** again.

## Expected result

The message names what is missing: an uppercase letter, a number and a symbol for `abcdefgh`, and a symbol for `Abcdefg1`.

## Actual result

Both passwords give "Password can not include invalid characters." Neither contains an invalid character.

## Evidence

Password `abcdefgh`:

![Registration form with the message for abcdefgh](img/BUG-REG-002-a.png)

Password `Abcdefg1`:

![Registration form with the message for Abcdefg1](img/BUG-REG-002-b.png)