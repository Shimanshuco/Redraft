# Deployment

Order: Supabase, Render (backend), Vercel (frontend), then OpenAI and LinkedIn. Put the project in a GitHub repository first. The `.env` files are ignored by git and must stay that way.

## 1. Supabase

1. Create a project and save the database password.
2. Open **Connect** and copy the **Session pooler** address. Put your password in place of the placeholder.
3. Under **Authentication**, turn off public sign ups. Accounts are created inside the app.
4. In the API settings, copy the project URL, the anon (publishable) key and the service role (secret) key.
5. On your computer, fill in `backend/.env`: `DATABASE_URL`, the three `SUPABASE_` values, and your own `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Set `SEED_SAMPLE_SOURCES=false` if you do not want sample pages.
6. Run `npm run db:setup --prefix backend`. This creates the tables in Supabase and your administrator.

The service role key can do everything in your project. It belongs only in the backend.

## 2. Backend on Render

1. Choose **New, Blueprint** and select the repository. Render reads `render.yaml`.
2. Fill in the values it asks for. For `ENCRYPTION_KEY` and `JOB_SECRET`, create two new random values:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. Enter a temporary `CLIENT_URL` such as `http://localhost:5173`. You change it in step 3.
4. When it is ready, open `https://YOUR-BACKEND.onrender.com/api/health`. It shows `{"status":"ok"}`.

## 3. Frontend on Vercel

1. In `frontend/vercel.json`, replace `YOUR-BACKEND.onrender.com` with your Render address. Commit and push.
2. In Vercel, import the repository and set **Root Directory** to `frontend`.
3. Add the environment variable `VITE_API_URL` with the value `/api`. Deploy.
4. In Render, change `CLIENT_URL` to your Vercel address, for example `https://redraft.vercel.app`, without a slash at the end.

## 4. OpenAI

Set `OPENAI_API_KEY` in Render. The account needs credit. `OPENAI_MODEL` can be changed at any time.

## 5. LinkedIn

1. Create an app in the LinkedIn developer portal. It has to be linked to a Company Page.
2. Add the products **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect**.
3. Under **Auth**, add these redirect addresses exactly:
   - `http://localhost:5173/api/linkedin/callback`
   - `https://YOUR-APP.vercel.app/api/linkedin/callback`
4. Set `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` in Render.
5. In the app, open **Destinations** and choose **Connect profile**.

For Company Pages, request the **Community Management API**. After LinkedIn approves it, set `LINKEDIN_ENABLE_ORGANIZATIONS=true`. LinkedIn may ask for a separate developer app for this product.

## 6. Daily job

A free Render server sleeps when nobody uses it, so its own timer can miss a run. `.github/workflows/scheduled-jobs.yml` wakes it up. In GitHub, under **Settings, Secrets and variables, Actions**, add:

- the variable `BACKEND_URL`: your Render address
- the secret `JOB_SECRET`: the same value as in Render

GitHub checks planned posts once an hour, so on a sleeping server a post can appear up to about an hour late.

## If something does not work

| Problem | Reason and solution |
|---|---|
| "The server could not be reached" | The free server is waking up. Wait a minute and try again |
| Every `/api` request shows the HTML page or 404 | The address in `frontend/vercel.json` is wrong |
| Sign in works but you are signed out at once | `VITE_API_URL` is not `/api`, so the cookie belongs to another website |
| CORS error | The same reason. Set `VITE_API_URL` to `/api` and deploy again |
| LinkedIn says the redirect URI does not match | It must be identical in LinkedIn and in `CLIENT_URL` + `/api/linkedin/callback` |
| "The LinkedIn API version is retired" | Update `LINKEDIN_API_VERSION` |
| Render stops with "settings are not valid" | The log names the variable that is missing |
