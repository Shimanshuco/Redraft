# Redraft: AI-powered LinkedIn content platform

Redraft collects LinkedIn posts that you are allowed to use, writes an original version with AI, and publishes it to your own LinkedIn account. Nothing is published before an administrator approves it.

## Start on your computer

You need [Node.js 22.12 or newer](https://nodejs.org). No accounts or keys are needed for the first start.

```bash
npm run setup   # installs everything, creates the .env files and the database
npm run dev     # starts the backend and the frontend
```

Open http://localhost:5173 and sign in with `admin@example.com` and `Admin@12345`. These values come from `backend/.env`.

Without keys the app uses safe replacements, and the dashboard says so:

| Service | Without a key | With a key |
|---|---|---|
| Database | Local PostgreSQL (PGlite) in `backend/.data` | Supabase PostgreSQL |
| Sign in | Password hash in our database | Supabase Auth |
| Writing | Demo writer with fixed rules, not AI | OpenAI Responses API |
| Publishing | Test destination, nothing is sent | Official LinkedIn Posts API |

## Features

- Sign in and sign out with two roles: administrator and content manager
- Add, edit, enable and disable source pages
- Daily collection through the official API, sample posts for demonstrations, and adding posts by hand
- Duplicate detection by post link and by text
- AI headline, caption, hashtags, category, sentiment and topics in four tones
- Review screen that marks copied passages and lists numbers missing from the original
- Approve or reject with reviewer, time, comment and the exact text
- Publish now or on a planned date, with protection against posting twice
- Dashboard, calendar, and history of collections, approvals, publishing and errors

From the optional list: several destinations, category and keyword filters, sentiment and topics, a publishing calendar, and a two-role review workflow. Not included: AI images and post analytics.

## Technology

React 19, Vite, Tailwind CSS, Node.js, Express 5, PostgreSQL (Supabase), Supabase Auth, OpenAI API, LinkedIn API, node-cron, Vercel and Render.

## Folders

```
backend/src/
  models/        M: all SQL, one file per table
  views/         V: decides which fields the API returns
  controllers/   C: reads the request, calls a model or service, sends a view
  routes/        which address belongs to which controller, and who may use it
  services/      business rules and outside services (OpenAI, LinkedIn, Supabase)
  middleware/    sign in, roles, validation, request limits, errors
  validators/    rules for incoming data
  jobs/          daily collection and scheduled publishing
  database/      schema.sql and the setup script
frontend/src/
  components/ui/ reusable parts: Button, Input, Modal, Table, Image and more
  components/    parts for one area: layout, sources, posts, review and more
  pages/         one file per screen
  hooks/ context/ services/ utils/
docs/            SRS, architecture and diagrams, API, deployment, test report
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts both parts for development |
| `npm test` | Runs all tests |
| `npm run build` | Builds the frontend |
| `npm run db:setup --prefix backend` | Creates the tables and the first administrator |

## Documents

- [Software requirements (SRS)](docs/SRS.md)
- [Architecture, DFD, ER diagram](docs/ARCHITECTURE.md)
- [API](docs/API.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Test cases and report](docs/TEST_REPORT.md)
- [Database schema (SQL)](backend/src/database/schema.sql)

## LinkedIn rules

The app does not scrape LinkedIn, automate a browser or read session cookies. Automatic collection works only for Company Pages you manage, through the official API. Other posts are added by hand with the owner's permission. Publishing to a Company Page needs LinkedIn's approval of the Community Management API.
