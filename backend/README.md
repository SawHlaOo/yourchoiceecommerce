# onlineshops

This backend uses Prisma and PostgreSQL, designed for a Neon PostgreSQL deployment on Vercel.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set `DATABASE_URL` and the admin bootstrap values in the environment or `.env` file:
   ```bash
   DATABASE_URL="postgresql://<user>:<password>@<host>:<port>/<database>?sslmode=require"
   JWT_SECRET="<your-secret>"
   ADMIN_NAME="Your Choice Admin"
   ADMIN_USERNAME="yourchoice_12"
   ADMIN_PASSWORD="<private admin password>"
   ```
3. Create or update the database schema:
   ```bash
   npm run db:push
   ```
4. Populate initial data for development:
   ```bash
   npm run db:seed
   ```
5. Create or update the configured administrator account and password:
   ```bash
   npm run admin:bootstrap
   ```
6. Start the API:
   ```bash
   npm run dev
   ```

If you see `The table ... does not exist` when querying the API, run `npm run db:push` to sync the Prisma schema with the database. If there is no data yet, run `npm run db:seed` to populate sample catalog and feature flag records.

## Telegram customer reply bot

Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_CHAT_ID` in the backend environment to enable the bot and seller purchase notifications. Set `TELEGRAM_WEBHOOK_SECRET` to a random 1-256 character value containing only letters, numbers, underscores, or hyphens. The bot searches active `ProductCard` records through the existing product service and does not store Telegram customer data in a separate table.

The backend accepts Telegram updates at `POST /telegram/webhook` and verifies Telegram's `X-Telegram-Bot-Api-Secret-Token` header. On Vercel, add `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, and `TELEGRAM_WEBHOOK_SECRET` to the backend project's environment variables.

Register the webhook once after deployment by making `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, and `TELEGRAM_WEBHOOK_URL` available to a local backend shell, where `TELEGRAM_WEBHOOK_URL` is `https://<your-backend-domain>/telegram/webhook`, then run:

```bash
pnpm telegram:set-webhook
```

The registration command only prints whether it succeeded; it never prints the bot token or webhook secret. Do not run the local long-polling bot with the same token while the webhook is active. The long poller is intentionally not started when `VERCEL` is set. Keep Telegram credentials in the backend environment only; do not expose them to the frontend.

Vercel deployment notes

- Deploy `backend` as its own Vercel project (set **Root Directory** to `backend`).
  The default export in `index.ts` is detected as the Express serverless function.
- Set `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URLS` in the Vercel project
  environment variables. `FRONTEND_URLS` is a comma-separated list of the
  exact production frontend origins, for example `https://shop.example.com`.
- Set `ADMIN_USERNAME` to `yourchoice_12` and `ADMIN_PASSWORD` to a private
  secret in the backend project's Vercel environment. Set `ADMIN_NAME` if
  desired. Run `npm run admin:bootstrap` once against the production database
  after setting these values; the password is stored as a hash. Do not commit
  or share the password.
- Use the Neon pooled or direct Postgres connection string exactly in the service environment.
  Keep `sslmode=require` enabled for Neon compatibility.
- Do not set `REDIS_URL` or `REDIS_HOST` unless a managed Redis service and a
  separately hosted queue worker are available. Vercel functions are not
  persistent workers.

Frontend deployment

Deploy `frontend` as a separate Vercel project with its Root Directory set to
`frontend`. Set `VITE_API_URL` to the backend deployment URL (without a trailing
slash), then redeploy the frontend. Add the frontend URL to `FRONTEND_URLS` in
the backend and redeploy the backend.

API versioning

The current API is exposed under the explicit `/api/v1` base path. Resource
routes remain modular under `routes/`, with controllers delegating business
logic to services. Examples:

- `GET /api/v1/products`
- `POST /api/v1/login`
- `GET /api/v1/feature-flags`

Customer registration collects a name and Telegram username; sign-in uses the
username only, without a password. A username is public and self-reported, so
this does not verify identity or Telegram group membership. Admins sign in
separately at `/admin/login` with their username and private password. Normal
customer sign-in does not accept passwords. The passwordless migration makes
the password column nullable so customer accounts can omit it; existing hashes
are preserved.

The OpenAPI documentation at `/docs` uses `/api/v1` as its server base URL.
The frontend client adds this version prefix centrally, so feature-specific API
modules only define resource paths.

Backend layers

- `routes/` defines versioned HTTP routes and middleware composition.
- `controllers/` translates HTTP requests into service calls and responses.
- `services/` owns business rules, validation decisions, authentication, and tokens.
- `repositories/` owns Prisma queries and database persistence.
- `lib/` contains shared infrastructure such as Prisma, Redis, and queues.

Health and readiness endpoints

- Liveness: GET /healthz — returns 200 when the server process is alive
- Readiness: GET /ready — returns 200 when the server can reach the database (and Redis, if configured). Use these for Kubernetes probes or load balancer checks.
