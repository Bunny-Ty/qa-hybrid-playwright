# Toolshop Hybrid Test Automation
 
> UI, API and hybrid tests for the Toolshop demo shop, built with Playwright and TypeScript, with a test plan, test cases and bug reports.
 
[![CI](https://github.com/Bunny-Ty/qa-hybrid-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/Bunny-Ty/qa-hybrid-playwright/actions/workflows/ci.yml) [Latest HTML report](https://bunny-ty.github.io/qa-hybrid-playwright/)
 
## Application Under Test
 
- App: [Toolshop, sprint5](https://github.com/testsmith-io/practice-software-testing), run locally with Docker. The tests never use the public site.
- Scope: registration, login, product search, filter and sort, cart, checkout.
 
A hybrid test combines both layers, for example it sets up data through the API and checks the result in the browser.
 
## Tech Stack
 
Playwright, TypeScript, Node.js 24, Docker Compose, GitHub Actions, GitHub Pages.
 
## Project Structure
 
- `docs/test-plan/`: test plan
- `docs/test-cases/`: 81 test cases, 80 of them automated
- `docs/bug-reports/`: bug reports with screenshots
- `tests/`: test specs
- `src/`: API clients, page objects, test data and fixtures
- `ci/`: pinned Toolshop images
 
## How to Run
 
Requirements: Node.js 24 and Docker with arm64 emulation (the `web` and `cron` images are arm64 only).
 
Start Toolshop, from the root of this repository:
 
```bash
git clone https://github.com/testsmith-io/practice-software-testing.git ../toolshop
git -C ../toolshop checkout d397d9c627691b186497e218436934c196288059
docker compose --project-directory ../toolshop -f ../toolshop/docker-compose.prod.yml -f ci/docker-compose.pinned.yml up -d
```
 
When the database is up, prepare it once:
 
```bash
docker compose --project-directory ../toolshop -f ../toolshop/docker-compose.prod.yml -f ci/docker-compose.pinned.yml exec -T -u root laravel-api chown -R www-data:www-data storage
docker compose --project-directory ../toolshop -f ../toolshop/docker-compose.prod.yml -f ci/docker-compose.pinned.yml exec -T laravel-api php artisan migrate:fresh --seed --force
```
 
Run the tests:
 
```bash
npm ci
npx playwright install chromium
npm test
npm run test:smoke
npm run report
```
 
The UI and API addresses default to `http://localhost:4200` and `http://localhost:8091`. Set `UI_URL` and `API_URL` to change them.
 
## Results
 
87 tests: 87 passed, including 15 expected failures.
 
A test for a known defect checks the correct behavior and is marked as an expected failure, so Playwright reports it as passed while the defect exists. If the defect disappears, the test is reported as failed and the mark is reviewed.
 
To see the real failures, set `SHOW_DEFECTS=1`:
 
```bash
# Windows cmd
set "SHOW_DEFECTS=1" && npx playwright test
# macOS and Linux
SHOW_DEFECTS=1 npx playwright test
```
 
## Known Defects
 
All were reproduced by hand before being reported.
 
| Bug | Title | Severity |
| --- | --- | --- |
| [BUG-REG-001](docs/bug-reports/BUG-REG-001.md) | Short password message says 6 characters instead of 8 | Minor |
| [BUG-REG-002](docs/bug-reports/BUG-REG-002.md) | Missing password requirement is reported as "invalid characters" | Minor |
| [BUG-REG-003](docs/bug-reports/BUG-REG-003.md) | Maximum age rule lets a 92-year-old register | Major |
| [BUG-REG-004](docs/bug-reports/BUG-REG-004.md) | A 3-digit US postal code is accepted | Minor |
| [BUG-REG-005](docs/bug-reports/BUG-REG-005.md) | A customer who is exactly 18 today cannot register | Major |
| [BUG-REG-006](docs/bug-reports/BUG-REG-006.md) | The API accepts a Dutch postal code without letters | Minor |
| [BUG-PROD-001](docs/bug-reports/BUG-PROD-001.md) | A search shorter than 3 characters is ignored without a message | Minor |
| [BUG-PROD-002](docs/bug-reports/BUG-PROD-002.md) | Pagination keeps page 5 highlighted after a new sort shows page 1 | Minor |
| [BUG-CART-001](docs/bug-reports/BUG-CART-001.md) | Adding from the product page takes the cart above the limit of 99 | Major |
| [BUG-CHK-001](docs/bug-reports/BUG-CHK-001.md) | A card holder name with digits gives an empty error box | Minor |
| [BUG-CHK-002](docs/bug-reports/BUG-CHK-002.md) | A 17-character gift card number is cut to 16 and accepted | Major |
| [BUG-CHK-003](docs/bug-reports/BUG-CHK-003.md) | After a guest order, a signed-in customer's order is missing from Invoices | Major |
| [BUG-CHK-004](docs/bug-reports/BUG-CHK-004.md) | The API creates an invoice with an invalid number of installments | Major |
| [BUG-CHK-005](docs/bug-reports/BUG-CHK-005.md) | No message says which billing address field is missing | Minor |
 
## Commit Convention
 
Every commit starts with the Jira ticket key: `PROJECT-xx: message`
 