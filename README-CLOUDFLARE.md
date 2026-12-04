# Cloudflare Workers + D1 deployment

This is the TypeScript migration of the AWS Lambda + DynamoDB implementation. It is developed on `cloudflare-workers-d1`; the `aws-lambda-dynamodb` production branch is intentionally unchanged.

## Preserved bot behavior

- Private-chat-only Telegram support flow.
- `/start`, `/help`, and `/change_roll`.
- Roll-number registration (8–12 letters/numbers).
- One combined conversation per roll number; subsequent messages append to the same ticket.
- Existing roll-number-to-Telegram-account ownership check.
- Admin-only `/tickets`, `/reply TICKET_ID message`, and `/close TICKET_ID`.
- Student `/status TICKET_ID`.
- Student and admin messages stored in the replies table.
- IST timestamps, notification fallback, and Telegram webhook secret validation.

Ticket codes continue to use the student's roll number, matching the current AWS branch. Existing legacy `BR-YYYYMMDD-ABC123` ticket codes remain accepted by admin reply/close and student status commands when present in the database.

## Cloudflare setup (one-time)

1. Create a Cloudflare account.
2. Create a D1 database named `support-system-db`:
   ```bash
   npx wrangler login
   npx wrangler d1 create support-system-db
   ```
3. Copy the returned database ID into `wrangler.toml`, replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`.
4. Apply the schema:
   ```bash
   npm install
   npx wrangler d1 migrations apply support-system-db --remote
   ```
5. Create a Cloudflare API token with permission to deploy Workers and manage D1 for the correct account. Store it only in GitHub Actions secrets.

## GitHub Actions configuration

Repository **Settings → Secrets and variables → Actions**:

Secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `ADMIN_TELEGRAM_ID`

Variable:
- `CLOUDFLARE_WORKER_URL` — full HTTPS Worker URL, for example `https://support-system.YOUR_SUBDOMAIN.workers.dev`.

Pushes to `cloudflare-workers-d1` run type-checking, apply remote D1 migrations, upload Worker secrets, and deploy the Worker. **Deployment does not change the live Telegram webhook.** The webhook cutover is a separate manual workflow named `Cut over Telegram webhook to Cloudflare`; it requires the explicit confirmation value `CUTOVER` and the `CLOUDFLARE_WORKER_URL` repository variable. Do not add AWS credentials to either workflow.

## Local development

```bash
npm install
npm run db:local
npx wrangler dev
```

Set local-only Worker secrets in `.dev.vars` (never commit this file):

```dotenv
TELEGRAM_BOT_TOKEN=...
TELEGRAM_WEBHOOK_SECRET=...
ADMIN_TELEGRAM_ID=...
``

## Cutover safety

- The AWS branch and its workflow are not changed by this migration.
- Do not register the Cloudflare webhook against the live bot until D1 is configured and the new Worker has passed end-to-end tests.
- Deployments never register or replace the webhook. Run the separate manual cutover workflow only when intentionally ready to switch production traffic.
- The workflow does not delete AWS resources or copy DynamoDB data.
- If the existing bot has live support data in DynamoDB, export and migrate users, tickets, and replies before switching production traffic. This scaffold does not silently discard or pretend to migrate that data.
- Keep a backup of the DynamoDB tables until the Cloudflare deployment is verified.

## Validation checklist

Test with a separate Telegram user:
1. `/start`, then register a valid roll number.
2. Send two separate messages and verify both appear in the same combined ticket.
3. Verify the admin receives a notification for each message.
4. Use `/tickets` from the configured admin account.
5. Use `/reply ROLL_NUMBER Your reply` and verify the student receives it.
6. Use `/status ROLL_NUMBER` from the student account.
7. Use `/close ROLL_NUMBER` from the admin account.
8. Verify a different Telegram account cannot claim an already-linked roll number.
9. Verify invalid webhook secrets receive HTTP 403.

Never commit Telegram tokens, webhook secrets, or Cloudflare API tokens.
