# BUG-PROD-002: Pagination keeps page 5 highlighted after a new sort shows page 1

| Field | Value |
| --- | --- |
| ID | BUG-PROD-002 |
| Area | Product search |
| Status | Open |
| Severity | Minor (proposed by the tester) |
| Test case | TC-PROD-013 |
| Former candidate | FND-07 |
| Environment | Toolshop sprint5 (Docker images pinned in `ci/docker-compose.pinned.yml`), UI v6.0.0, local Docker, Chrome incognito window on Windows 10, not signed in |
| First reproduced in a fresh session | 2026-12-16 |

## Summary

When the sort order changes on page 5, the list goes back to the first page but the pagination still highlights page 5.

## Steps to reproduce

1. Open `http://localhost:4200` in a new private window.
2. Click page **5** in the pagination.
3. Choose **Name (A - Z)** in the **Sort** list.
4. Scroll to the pagination.
5. Click page **1**.

## Expected result

After the sort, the pagination highlights the page that the list shows.

## Actual result

The list shows the first page (it starts with "Adjustable Wrench") while page 5 is highlighted. Clicking page 1 moves the highlight and the list stays the same.

## Evidence

After the sort, page 5 highlighted:

![First page of sorted products with page 5 highlighted](img/BUG-PROD-002-a.png)

After clicking page 1, same products:

![Same products with page 1 highlighted](img/BUG-PROD-002-b.png)