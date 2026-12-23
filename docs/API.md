# API

All addresses start with `/api`. Data is JSON. The session cookie is set by signing in.

Errors always look like this:

```json
{ "error": { "message": "Please check the highlighted fields.", "code": "VALIDATION", "fields": { "name": "Name is required" } } }
```

| Status | Meaning |
|---|---|
| 401 | Not signed in |
| 403 | The role is not allowed to do this |
| 404 | Not found |
| 409 | Conflict: duplicate, or changed by someone else |
| 422 | A value is missing or wrong |
| 429 | Too many requests |
| 502, 503 | OpenAI, LinkedIn or Supabase had a problem |

| Method and address | Purpose | Who |
|---|---|---|
| GET /health | Is the server running | Everyone |
| POST /auth/login | Sign in: `email`, `password` | Everyone |
| POST /auth/logout | Sign out | Everyone |
| GET /auth/me | The signed in user, or `null` | Everyone |
| GET /dashboard, GET /services | Numbers, activity, connected services | User |
| GET /sources | List, `search` | User |
| POST /sources, PUT /sources/:id | Add, edit | Admin |
| PATCH /sources/:id/active | Enable or disable: `isActive` | Admin |
| GET /posts | List: `search`, `sourceId`, `state`, `page` | User |
| POST /posts | Add a post by hand | User |
| POST /posts/:id/rewrites | Write an AI version: `tone` | User |
| POST /collections | Run the collection now | Admin |
| GET /rewrites | List: `status`, `category`, `search`, `page` | User |
| GET /rewrites/calendar | Planned posts: `from`, `to` | User |
| GET /rewrites/:id | Draft with checks, versions and records | User |
| PUT /rewrites/:id | Save changes. Needs the current `revision` | User |
| POST /rewrites/:id/approve, /reject | Decide: `revision`, `comment` | Admin |
| POST /rewrites/:id/publish | Publish: `destinationId`, `confirmedNotPosted` | Admin |
| PUT /rewrites/:id/schedule | Plan: `scheduledAt` (or `null`), `destinationId` | Admin |
| GET /destinations | List | User |
| PATCH /destinations/:id/active | Enable or disable | Admin |
| GET /linkedin/connect, /linkedin/callback | Connect LinkedIn (OAuth) | Admin |
| GET /history/collections, /approvals, /publishing | Records, `page` | User |
| GET /history/errors | Error log | Admin |
| GET /users, POST /users, PATCH /users/:id | Manage users | Admin |
| POST /jobs/daily-collection, /jobs/publish-due | For an outside scheduler, header `x-job-secret` | Job secret |
