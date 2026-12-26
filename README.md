# BitsResources Student Support Bot

A Telegram-based support system for students using **BitsResources**. Students can send questions or report issues through Telegram, and the support admin receives notifications and can reply directly in the same chat.

<details>
<summary>Project status</summary>

- **Status:** Live and actively used for student support
- **Runtime:** Cloudflare Workers
- **Database:** Cloudflare D1
- **Language:** TypeScript
- **Telegram bot:** [@DigitalSupportDesk_Bot](https://t.me/DigitalSupportDesk_Bot)
- **Worker health endpoint:** https://support-system.bitsresourcesr22.workers.dev
- **Active deployment branch:** `cloudflare-workers-d1`

</details>

## What it does

- Students start the Telegram bot and register their roll number.
- Students send support questions or issues directly through Telegram.
- New messages are saved as support tickets in Cloudflare D1.
- The admin receives a Telegram notification when a student sends a message.
- Further messages from the same student are added to the same roll-number conversation.
- The admin can view recent tickets, reply to students, and close tickets.
- Students can check their ticket status.
- Replies are delivered directly to the student's Telegram chat.

## Student commands and flow

1. Open [@DigitalSupportDesk_Bot](https://t.me/DigitalSupportDesk_Bot) and send `/start`.
2. Enter your college roll number when prompted (8–12 letters or numbers).
3. Send your question or support issue.
4. Continue sending messages in the same chat; they are grouped under your roll number.

| Command | Purpose |
| --- | --- |
| `/start` | Start the bot and register or continue |
| `/help` | View usage instructions |
| `/change_roll` | Register a different roll number |
| `/status ROLL_NUMBER` | Check your support ticket status |

**Important:** A roll number is linked to the Telegram account that first registers it. Another Telegram account cannot take over that roll number through the bot.

## Admin commands

The configured admin Telegram account receives notifications for new student messages.

| Command | Purpose |
| --- | --- |
| `/tickets` | View the latest 20 support tickets |
| `/reply ROLL_NUMBER Your message` | Send a reply to a student |
| `/close ROLL_NUMBER` | Close an open support ticket |

Admin commands are restricted to the configured admin Telegram ID in a private Telegram chat.

## Architecture

```text
Student Telegram account
        |
        v
Telegram Bot API
        |
        v
Cloudflare Worker (TypeScript)
        |
        +------> Cloudflare D1
        |        - support_users
        |        - support_tickets
        |        - support_replies
        |
        +------> Admin Telegram notifications
        |
        +<------ Admin replies
        |
        v
Student receives the reply in Telegram
```

## Technology

- **Cloudflare Workers** — webhook runtime and request handling.
- **Cloudflare D1** — stores student profiles, tickets, and replies.
- **TypeScript** — bot and webhook implementation.
- **Telegram Bot API** — student conversations and admin notifications.
- **GitHub Actions** — validates and deploys the Worker.

## Deployment and repository branches

The active Cloudflare implementation is maintained on `cloudflare-workers-d1`.

- Pushes to `cloudflare-workers-d1` run the Cloudflare deployment workflow.
- The workflow checks TypeScript, applies D1 migrations, uploads Worker secrets, and deploys the Worker.
- The live Telegram webhook is managed separately from ordinary deployments.

### Production safety

The older `aws-lambda-dynamodb` branch is retained separately and has not been changed by this Cloudflare migration. The Cloudflare implementation uses its own D1 database. Historical AWS/DynamoDB records were not imported; this deployment handles fresh support records going forward.

For the Cloudflare implementation and setup details, see [README-CLOUDFLARE.md](README-CLOUDFLARE.md). The legacy AWS deployment guide is [README-AWS.md](README-AWS.md).

## Configuration

The Cloudflare deployment uses GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `ADMIN_TELEGRAM_ID`

The Worker URL is configured through the repository variable `CLOUDFLARE_WORKER_URL` for the webhook cutover workflow.

**Never commit bot tokens, webhook secrets, admin IDs, or Cloudflare API tokens to the repository.** Keep them in GitHub Actions secrets or the appropriate secret store.

## Health check

Open the Worker URL in a browser:

https://support-system.bitsresourcesr22.workers.dev

A healthy Worker returns a JSON response identifying the service as **BitsResources Telegram Support Bot** running on **Cloudflare Workers**.

## Support

Students can contact BitsResources support through [@DigitalSupportDesk_Bot](https://t.me/DigitalSupportDesk_Bot).

## License

See [LICENSE](LICENSE).
