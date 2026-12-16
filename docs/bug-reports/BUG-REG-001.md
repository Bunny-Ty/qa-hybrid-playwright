# BUG-REG-001: Short password message says 6 characters instead of 8

| Field | Value |
| --- | --- |
| ID | BUG-REG-001 |
| Area | Registration |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-REG-009 |
| Former candidate | FND-01 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10 |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

When the password is too short, the error message gives a minimum of 6 characters. The hint on the same page says at least 8.

## Steps to reproduce

1. Open `http://localhost:4200/auth/register` in a new private window.
2. Enter `abc` in the Password field.
3. Click **Register**.

## Expected result

The message says the password needs at least 8 characters, as the page hint does.

## Actual result

The message says "Password must be minimal 6 characters long."

## Evidence

![Registration form with the wrong minimum length](img/BUG-REG-001.png)