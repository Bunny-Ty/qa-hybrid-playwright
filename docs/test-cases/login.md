# Test Cases: Login and Logout (FT-02)

## How to read this file

| Term | Meaning |
| --- | --- |
| Level | Where the test runs: `UI` (browser only), `API` (HTTP requests only) or `Hybrid` (data prepared through the API, then checked in the browser or the other way round) |
| Priority | High (main flow), Medium (validation and security rules), Low (cosmetic issues) |
| Auto | `Yes` = automated with Playwright. `No` = not automated, the reason is given in brackets |
| Feature | Feature ID from the test plan (FT-02 = Login and logout) |

Expected results come from the validation rules in the application source and from the behavior seen during exploration (2026-12-11).

## Test data

| Field | Value |
| --- | --- |
| Customer | A new customer is created through the API before each test, with a unique email such as a3.<timestamp>@example.com and a generated password |
| Why not the seed customer | Tests that lock an account must never use the shared seed account, so every test creates its own customer |
| Wrong password | Any value different from the generated password |
| Unregistered email | A unique email that was never registered |

## Test cases

| ID | Title | Level | Priority | Auto | Precondition | Steps | Expected result | Feature |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-LOGIN-001 | Log in with valid credentials | UI | High | Yes | A customer exists (created through the API) | 1. Open /auth/login. 2. Enter the email and password. 3. Click Login. | The account page opens and the customer name is shown in the header | FT-02 |
| TC-LOGIN-002 | Log in through the API | API | High | Yes | A customer exists (created through the API) | 1. Send POST /users/login with the email and password. | Response 200 with an access token | FT-02 |
| TC-LOGIN-003 | The token gives access to the customer profile | API | High | Yes | A customer is logged in through the API | 1. Send GET /users/me with the token. | Response 200 with the email of the logged-in customer | FT-02 |
| TC-LOGIN-004 | A wrong password is rejected | UI | High | Yes | A customer exists (created through the API) | 1. Open /auth/login. 2. Enter the email and a wrong password. 3. Click Login. | The message "Invalid email or password" is shown and the login page stays open | FT-02 |
| TC-LOGIN-005 | An unregistered email is rejected with the same message | UI | Medium | Yes | None | 1. Open /auth/login. 2. Enter an unregistered email and any password. 3. Click Login. | The message "Invalid email or password" is shown, so the page does not reveal whether the email exists | FT-02 |
| TC-LOGIN-006 | A wrong password is rejected by the API | API | Medium | Yes | A customer exists (created through the API) | 1. Send POST /users/login with the email and a wrong password. | Response 401 and no access token | FT-02 |
| TC-LOGIN-007 | An empty form shows a message for each field | UI | High | Yes | None | 1. Open /auth/login. 2. Click Login with both fields empty. | The messages "Email is required" and "Password is required" are shown | FT-02 |
| TC-LOGIN-008 | An email in a wrong format is rejected | UI | Medium | Yes | None | 1. Open /auth/login. 2. Enter the email `abc` and any password. 3. Click Login. | The message "Email format is invalid" is shown | FT-02 |
| TC-LOGIN-009 | The account is locked after 3 failed attempts | API | High | Yes | A customer exists (created through the API) | 1. Send POST /users/login 3 times with a wrong password. 2. Send POST /users/login with the correct password. | Response 423 (Locked) with the message "Account locked, too many failed attempts. Please contact the administrator." | FT-02 |
| TC-LOGIN-010 | A locked account cannot log in through the browser | Hybrid | High | Yes | A customer is locked through the API (3 failed attempts) | 1. Open /auth/login. 2. Enter the email and the correct password. 3. Click Login. | The lock message is shown and the account page does not open | FT-02 |
| TC-LOGIN-011 | Two failed attempts do not lock the account | Hybrid | Medium | Yes | A customer exists; 2 failed logins are sent through the API | 1. Open /auth/login. 2. Enter the email and the correct password. 3. Click Login. | The account page opens | FT-02 |
| TC-LOGIN-012 | Log out | UI | High | Yes | A customer is logged in | 1. Open the account menu in the header. 2. Click Sign out. | The login page opens and the header shows the Sign in link again | FT-02 |
| TC-LOGIN-013 | The account page needs a login | UI | High | Yes | Not logged in | 1. Open /account directly. | The login page opens | FT-02 |
| TC-LOGIN-014 | The profile endpoint needs a token | API | Medium | Yes | None | 1. Send GET /users/me without a token. | Response 401 | FT-02 |
| TC-LOGIN-015 | The password field hides the typed characters | UI | Low | Yes | None | 1. Open /auth/login. 2. Check the type of the password field. | The field type is `password` | FT-02 |