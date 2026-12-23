# Test cases and report

Date of the last run: 23 December 2026, Node.js 22, Linux.

| Group | Test cases | Passed | Failed |
|---|---|---|---|
| Backend with the local database (PGlite) | 40 | 40 | 0 |
| Backend with a PostgreSQL 16 server | 40 | 40 | 0 |
| Frontend | 9 | 9 | 0 |

Run them again with `npm test`. To use a PostgreSQL server, set `TEST_DATABASE_URL`. Its database is emptied and its name must end with `_test`.

## Backend

| ID | Test case | File | Result |
|---|---|---|---|
| TC-01 | correct details sign the user in and hide the password | `auth.test.js` | Passed |
| TC-02 | a wrong password and an unknown email get the same answer | `auth.test.js` | Passed |
| TC-03 | protected pages need a session, and sign out ends it | `auth.test.js` | Passed |
| TC-04 | a content manager cannot use administrator functions | `auth.test.js` | Passed |
| TC-05 | an administrator can add a user, and turning it off works at once | `auth.test.js` | Passed |
| TC-06 | administrators cannot remove their own access | `auth.test.js` | Passed |
| TC-07 | repeated wrong passwords are blocked | `auth.test.js` | Passed |
| TC-08 | sources can be added, edited, disabled and enabled | `collection.test.js` | Passed |
| TC-09 | the same page cannot be added twice, even with a different link | `collection.test.js` | Passed |
| TC-10 | only LinkedIn page links are accepted | `collection.test.js` | Passed |
| TC-11 | a post can be submitted by hand with permission | `collection.test.js` | Passed |
| TC-12 | duplicates are found by link and by text | `collection.test.js` | Passed |
| TC-13 | two identical requests at the same time store one post | `collection.test.js` | Passed |
| TC-14 | a collection run stores new posts, counts duplicates and is logged | `collection.test.js` | Passed |
| TC-15 | the scheduled run happens once per day | `collection.test.js` | Passed |
| TC-16 | a source that fails does not stop the others | `collection.test.js` | Passed |
| TC-17 | posts can be searched and filtered | `collection.test.js` | Passed |
| TC-18 | rewriting gives a headline, caption, hashtags and category | `review.test.js` | Passed |
| TC-19 | writing again adds a version and replaces the old one | `review.test.js` | Passed |
| TC-20 | edits are saved and hashtags are cleaned | `review.test.js` | Passed |
| TC-21 | an old copy of the page cannot overwrite newer text | `review.test.js` | Passed |
| TC-22 | approval stores who, when and which text | `review.test.js` | Passed |
| TC-23 | rejecting needs a reason, and managers cannot decide | `review.test.js` | Passed |
| TC-24 | editing an approved post sends it back to review | `review.test.js` | Passed |
| TC-25 | approval records cannot be changed, even in the database | `review.test.js` | Passed |
| TC-26 | text that is too long for LinkedIn is refused | `review.test.js` | Passed |
| TC-27 | the checks find copied text and new numbers | `review.test.js` | Passed |
| TC-28 | a post without approval cannot be published | `publishing.test.js` | Passed |
| TC-29 | an approved post is published to the test destination and logged | `publishing.test.js` | Passed |
| TC-30 | two clicks at the same time publish once | `publishing.test.js` | Passed |
| TC-31 | a live post is sent to the official Posts API in the right format | `publishing.test.js` | Passed |
| TC-32 | a refused post is marked as failed and can be tried again | `publishing.test.js` | Passed |
| TC-33 | after a timeout the user must check LinkedIn before a retry | `publishing.test.js` | Passed |
| TC-34 | a scheduled post is published when its time comes | `publishing.test.js` | Passed |
| TC-35 | an expired connection cannot be used | `publishing.test.js` | Passed |
| TC-36 | special characters are escaped for LinkedIn and read back correctly | `publishing.test.js` | Passed |
| TC-37 | connecting LinkedIn stores an encrypted token that is never sent to the browser | `publishing.test.js` | Passed |
| TC-38 | Supabase Auth checks the password and no hash is kept by us | `services.test.js` | Passed |
| TC-39 | the OpenAI answer is used and cleaned | `services.test.js` | Passed |
| TC-40 | an AI failure is explained, logged and creates no post | `services.test.js` | Passed |

## Frontend

| ID | Test case | File | Result |
|---|---|---|---|
| UI-01 | a guest sees "Sign in" and no "Sign out" | `navigation.test.jsx` | Passed |
| UI-02 | a signed in user sees "Dashboard" and "Sign out" instead of "Sign in" | `navigation.test.jsx` | Passed |
| UI-03 | after signing out the "Sign in" button is back | `navigation.test.jsx` | Passed |
| UI-04 | a guest who opens a protected page is sent to sign in | `navigation.test.jsx` | Passed |
| UI-05 | a signed in user cannot open the sign in page | `navigation.test.jsx` | Passed |
| UI-06 | a content manager does not see administrator pages in the menu | `navigation.test.jsx` | Passed |
| UI-07 | a wrong password shows the reason | `navigation.test.jsx` | Passed |
| UI-08 | copied passages are marked and the text stays complete | `utils.test.js` | Passed |
| UI-09 | the preview text has the parts in the right order | `utils.test.js` | Passed |

## Walk through the whole app in a browser

Done in Chromium with the local database, the demo writer and the test destination.

| Step | Result |
|---|---|
| Open a protected page as a guest | Sign in page, then back to the requested page |
| Collect now | 2 new posts and 1 duplicate from 3 sample sources |
| Add a source with a wrong link, then a correct one | Error at the field, then saved |
| Add a post by hand | Saved |
| Rewrite, edit, add a hashtag, save | Saved. Approve is off until changes are saved |
| Approve, schedule, open the calendar | Shown on the chosen day |
| Publish now to the test destination | Published, with a post id and time |
| Reject without a reason, then with one | Error at the field, then rejected |
| All main screens at 375 px width | No sideways scrolling |

## Not tested with the real services

The tests use stand-ins for Supabase Auth, OpenAI and LinkedIn, because real keys are needed. After adding your keys, check these by hand and write down the result:

| Check | Date | Result |
|---|---|---|
| Sign in through Supabase Auth |23 Dec 2026 |Passed — Successfully logged in to deployed Redraft application. |
| Rewrite with OpenAI |23 Dec 2026 |Passed — Successfully generated an AI-written draft using gpt-6-luna. |
| Connect LinkedIn and publish one post |— |Not tested — LinkedIn OAuth and publishing integration pending. |
| Daily job on the deployed server |— |Not tested — LinkedIn OAuth and publishing integration pending. |
