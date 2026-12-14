# Test Cases: Registration (FT-01)

## How to read this file

| Term | Meaning |
| --- | --- |
| Level | Where the test runs: `UI` (browser only), `API` (HTTP requests only) or `Hybrid` (data prepared through the API, then checked in the browser or the other way round) |
| Priority | High (main flow), Medium (validation and boundaries), Low (message text and cosmetic issues) |
| Auto | `Yes` = automated with Playwright. `No` = not automated, the reason is given in brackets |
| FND-nn | Defect candidate: a possible bug found during exploration and not yet confirmed. The test checks the expected behavior, so it is expected to fail while the defect exists. See Section 10 of the test plan |
| Feature | Feature ID from the test plan (FT-01 = Registration) |

Expected results come from the validation rules in the application source and from the behavior seen during exploration (2026-12-11).

## Test data

| Field | Valid value |
| --- | --- |
| First name / Last name | Test / User |
| Date of birth | 1995-05-15 |
| Country, postal code, house number | US, 90210, 42 (street, city and state are filled in automatically) |
| Phone | 0123456789 |
| Email | Unique at run time, for example a3.<timestamp>@example.com |
| Password | Generated at run time (at least 8 characters, upper and lower case, a number and a symbol). No password is stored in the repository |

## Test cases

| ID | Title | Level | Priority | Auto | Precondition | Steps | Expected result | Feature |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-REG-001 | Register with valid data | UI | High | Yes | None | 1. Open /auth/register. 2. Fill all fields with valid data. 3. Click Register. | The customer is created and the login page opens | FT-01 |
| TC-REG-002 | Register with valid data through the API | API | High | Yes | None | 1. Send POST /users/register with valid data. | Response 201 with the new customer; the password is not returned | FT-01 |
| TC-REG-003 | A registered customer can log in | Hybrid | High | Yes | None | 1. Register through the API. 2. Open /auth/login in the browser. 3. Log in with the new email and password. | The account page opens | FT-01 |
| TC-REG-004 | Registered data is shown in the profile | Hybrid | Medium | Yes | A customer is registered through the API | 1. Log in as the customer. 2. Open /account/profile. | First name, last name, email, phone, postal code and country match the registered data | FT-01 |
| TC-REG-005 | Empty form shows a message for every required field | UI | High | Yes | None | 1. Open /auth/register. 2. Click Register with all fields empty. | Each required field shows its required-field message and no customer is created | FT-01 |
| TC-REG-006 | Email that already exists is rejected | Hybrid | High | Yes | A customer exists (created through the API) | 1. Open /auth/register. 2. Fill all fields with the existing email. 3. Click Register. | The message "A customer with this email address already exists." is shown | FT-01 |
| TC-REG-007 | The same email in capital letters is rejected | Hybrid | Medium | Yes | A customer exists (created through the API) | 1. Open /auth/register. 2. Fill all fields with the existing email in capital letters. 3. Click Register. | The message "A customer with this email address already exists." is shown | FT-01 |
| TC-REG-008 | Email in a wrong format is rejected | UI | Medium | Yes | None | 1. Open /auth/register. 2. Enter the email `abc`, then `abc@`. 3. Leave the field. | The message "Email format is invalid" is shown for both values | FT-01 |
| TC-REG-009 | A password shorter than 8 characters shows the right message | UI | Low | Yes (known defect FND-01) | None | 1. Open /auth/register. 2. Enter the password `abc`. 3. Leave the field. | The message says the password needs at least 8 characters, as the page hint does | FT-01 |
| TC-REG-010 | A password missing a requirement shows the missing requirement | UI | Low | Yes (known defect FND-02) | None | 1. Open /auth/register. 2. Enter the password `abcdefgh`, then `Abcdefg1`. 3. Leave the field. | The message names the missing requirement (upper case, number or symbol), not "invalid characters" | FT-01 |
| TC-REG-011 | A weak password is rejected by the API | API | Medium | Yes | None | 1. Send POST /users/register with valid data and the password `abcdefgh`. | Response 422 and no customer is created | FT-01 |
| TC-REG-012 | A customer under 18 is rejected | UI | High | Yes | None | 1. Open /auth/register. 2. Enter a date of birth less than 18 years ago, then a date in the future. 3. Fill the other fields and click Register. | The message "Customer must be 18 years old." is shown and no customer is created | FT-01 |
| TC-REG-013 | A customer who is exactly 18 today can register | UI | Medium | Yes (known defect FND-05) | None | 1. Open /auth/register. 2. Enter a date of birth exactly 18 years before today. 3. Fill the other fields and click Register. | The customer is created | FT-01 |
| TC-REG-014 | A customer older than 75 is rejected | API | Medium | Yes (known defect FND-03) | None | 1. Send POST /users/register with a date of birth 77 years ago. | Response 422 with the message "Customer must be younger than 75 years old." | FT-01 |
| TC-REG-015 | A customer aged 96 is rejected | UI | Medium | Yes | None | 1. Open /auth/register. 2. Enter the date of birth 1930-01-01. 3. Fill the other fields and click Register. | The message "Customer must be younger than 75 years old." is shown | FT-01 |
| TC-REG-016 | Names longer than the limit are rejected | UI | Medium | Yes | None | 1. Open /auth/register. 2. Enter a first name of 41 characters and a last name of 21 characters. 3. Fill the other fields and click Register. | The messages "The first name field must not be greater than 40 characters." and "The last name field must not be greater than 20 characters." are shown | FT-01 |
| TC-REG-017 | Names at the limit are accepted | UI | Medium | Yes | None | 1. Open /auth/register. 2. Enter a first name of 40 characters and a last name of 20 characters. 3. Fill the other fields and click Register. | The customer is created and the login page opens | FT-01 |
| TC-REG-018 | A phone number with letters is rejected | UI | Medium | Yes | None | 1. Open /auth/register. 2. Enter a phone number with letters. 3. Fill the other fields and click Register. | The message "Only numbers are allowed." is shown and no customer is created | FT-01 |
| TC-REG-019 | A US postal code with fewer than 5 digits is rejected | UI | Medium | Yes (known defect FND-04) | None | 1. Open /auth/register. 2. Select country US. 3. Enter the postal code `902`. 4. Fill the other fields and click Register. | The postal code is rejected and no customer is created | FT-01 |
| TC-REG-020 | The postal code format follows the selected country | API | Medium | Yes (known defect FND-12) | None | 1. Send POST /users/register with country NL and the postal code `1011AB`. 2. Send it again with the postal code `1011`. | The first request succeeds; the second returns 422 with the message "The postal code format is not valid for the selected country." | FT-01 |
| TC-REG-021 | Error messages are readable and aligned with their fields | UI | Low | No (judged visually) | None | 1. Open /auth/register. 2. Click Register with empty fields. | Error messages are readable and placed under their fields | FT-01 |