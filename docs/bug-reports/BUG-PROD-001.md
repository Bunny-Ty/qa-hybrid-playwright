# BUG-PROD-001: A search shorter than 3 characters is ignored without a message

| Field | Value |
| --- | --- |
| ID | BUG-PROD-001 |
| Area | Product search |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-PROD-005 |
| Former candidate | FND-06 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10, signed in as a test customer |
| First reproduced | 2026-12-16 |

## Summary

When the search text has 1 or 2 characters, clicking Search does nothing. The product list stays the same and no message explains why.

## Steps to reproduce

1. Open `http://localhost:4200` in a private window and open the browser Network tab.
2. Enter `!!` in the Search box and click **Search**.
3. Repeat with `ha`.
4. For comparison, enter `!!!` and click **Search**.

## Expected result

The application searches, or it says that the search needs at least 3 characters.

## Actual result

- `!!` and `ha`: no request is sent, the product list does not change and there is no message.
- `!!!`: a request is sent and the page shows "There are no products found."

The first candidate blamed special characters. The comparison shows that the length causes the problem.

## Likely cause

From reading the source (`sprint5/UI/src/app/products/overview/overview.component.ts`): the search field requires at least 3 characters, and an invalid form returns without showing anything.

## Evidence

`!!`, no request and no message:

![Search for two characters with an empty Network tab](img/BUG-PROD-001-a.png)

`!!!`, searched normally:

![Search for three characters with no results](img/BUG-PROD-001-b.png)