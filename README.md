<div align="center">

<img src="https://capsule-render.vercel.app/api?type=venom&height=220&color=0:0f172a,45:1d4ed8,100:06b6d4&text=BitsResources%20Support&fontColor=ffffff&fontSize=48&fontAlignY=42&desc=Student%20Support%20%7C%20Powered%20by%20Automation&descAlignY=62&descSize=16&animation=fadeIn" width="100%" alt="BitsResources Support — Student Support powered by Automation" />

<p>
  <a href="https://t.me/DigitalSupportDesk_Bot"><img src="https://img.shields.io/badge/Telegram-Open%20Support%20Bot-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Open Telegram support bot" /></a>
  <a href="https://support-system.bitsresourcesr22.workers.dev"><img src="https://img.shields.io/badge/Worker-Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Worker" /></a>
  <img src="https://img.shields.io/badge/Database-D1-F48120?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare D1" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

### Turning student questions into a simple, trackable support experience.

[Explore the bot](https://t.me/DigitalSupportDesk_Bot) · [Check service](https://support-system.bitsresourcesr22.workers.dev) · [View source](https://github.com/Abhilash-nallam/Support-System)

</div>

---

## ✦ About the project

**BitsResources Student Support System** is a Telegram-based support service built to help students contact support without needing a separate website login or a manual support process.

Students message the bot, their requests are recorded in Cloudflare D1, and the support admin receives a Telegram notification. The admin can respond directly, and the student receives the reply in the same Telegram conversation.

<div align="center">

| <img src="https://img.shields.io/badge/Service-Live-16A34A?style=flat-square" alt="Live service" /> | <img src="https://img.shields.io/badge/Platform-Cloudflare-orange?style=flat-square" alt="Cloudflare" /> | <img src="https://img.shields.io/badge/Support-Telegram-26A5E4?style=flat-square" alt="Telegram" /> |
|:---:|:---:|:---:|
| **Actively used** | **Serverless runtime** | **Student communication** |

</div>

## ⚡ What happens behind the scenes?

<table>
<tr>
<td width="50%" valign="top">

### 🎓 Student experience

- Start the support bot.
- Register a college roll number.
- Send a question or report an issue.
- Receive a confirmation and ticket reference.
- Continue the conversation in Telegram.
- Receive the admin's reply in the same chat.

</td>
<td width="50%" valign="top">

### 🛠️ Admin experience

- Receive new-ticket notifications.
- View the latest support tickets.
- Read student messages and timestamps.
- Reply directly through Telegram.
- Close resolved tickets.
- Keep conversations organised by roll number.

</td>
</tr>
</table>

## 🔄 Automated support workflow

<div align="center">

```mermaid
flowchart TD
    A["🎓 Student opens Telegram bot"] --> B["Register roll number"]
    B --> C["Send support message"]
    C --> D["☁️ Cloudflare Worker"]
    D --> E[("Cloudflare D1")]
    D --> F["📩 Admin notification"]
    F --> G["Admin reviews and replies"]
    G --> D
    D --> H["💬 Telegram delivers reply"]
    H --> I["Student receives support"]
```

</div>

> **Automation at work:** Telegram handles the conversation, Cloudflare Workers processes incoming updates, and D1 stores the support records. No separate server needs to be maintained for the webhook.

## 🧩 Features

| Feature | Description |
|:--|:--|
| Student registration | Register using an 8–12 character roll number |
| Ticket creation | First support message creates the student's ticket |
| Conversation history | Further messages are added to the same roll-number conversation |
| Admin alerts | New student messages trigger Telegram notifications |
| Direct replies | Admin replies reach the student's Telegram chat |
| Ticket status | Students can check their ticket status |
| Ticket closure | Admin can close resolved tickets |
| Access protection | Admin commands are restricted to the configured admin account |
| Webhook validation | Telegram webhook secret is validated before processing |

## 🤖 Try the Telegram bot

<div align="center">

<a href="https://t.me/DigitalSupportDesk_Bot">
  <img src="https://img.shields.io/badge/START%20A%20SUPPORT%20CHAT-Open%20@DigitalSupportDesk_Bot-229ED9?style=for-the-badge&logo=telegram&logoColor=white" alt="Start a support chat with DigitalSupportDesk_Bot" />
</a>

**Student journey**

1. Send `/start`.
2. Enter your roll number when prompted.
3. Send your question or issue.
4. Continue the conversation in the same chat.

| Student command | Action |
|:--|:--|
| `/start` | Start or continue support |
| `/help` | Show instructions |
| `/change_roll` | Register a different roll number |
| `/status ROLL_NUMBER` | Check ticket status |

</div>

## 🔐 Admin command centre

| Admin command | Action |
|:--|:--|
| `/tickets` | View the latest 20 tickets |
| `/reply ROLL_NUMBER Your message` | Reply to a student |
| `/close ROLL_NUMBER` | Close an open ticket |

Admin commands work only from the configured admin Telegram account in a private chat. A student's roll number is linked to the Telegram account that registered it.

## 🏗️ Technology stack

<div align="center">

<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
<a href="https://workers.cloudflare.com/"><img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" /></a>
<a href="https://developers.cloudflare.com/d1/"><img src="https://img.shields.io/badge/Cloudflare_D1-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare D1" /></a>
<a href="https://core.telegram.org/bots/api"><img src="https://img.shields.io/badge/Telegram_Bot_API-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram Bot API" /></a>
<a href="https://github.com/features/actions"><img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" /></a>

</div>

| Layer | Technology | Responsibility |
|:--|:--|:--|
| Runtime | Cloudflare Workers | Receives and processes Telegram webhooks |
| Database | Cloudflare D1 | Stores users, tickets and replies |
| Application | TypeScript | Implements support-bot logic |
| Messaging | Telegram Bot API | Student chats and admin notifications |
| Delivery | GitHub Actions | Type-checks, applies migrations and deploys |

### Database structure

- `support_users` — student Telegram profile and roll-number mapping.
- `support_tickets` — ticket and conversation details.
- `support_replies` — individual student and admin replies.

## 🚀 Deployment

The active implementation is maintained on **`cloudflare-workers-d1`**.

1. GitHub Actions validates the TypeScript project.
2. The workflow applies remote D1 migrations.
3. Required secrets are uploaded to the Worker.
4. The Worker is deployed to Cloudflare.
5. Telegram webhook cutover is handled separately from normal deployments.

**Production safety:** The legacy `aws-lambda-dynamodb` branch is kept separate and was not changed by this migration. The Cloudflare deployment uses its own D1 database. Historical AWS/DynamoDB records were not imported; fresh support records are handled by the Cloudflare implementation.

For deployment details, see **[Cloudflare setup guide](README-CLOUDFLARE.md)**. The legacy AWS guide remains available in [README-AWS.md](README-AWS.md).

## 🩺 Live service check

The Worker health endpoint is:

**[support-system.bitsresourcesr22.workers.dev](https://support-system.bitsresourcesr22.workers.dev)**

A healthy response identifies the service as `BitsResources Telegram Support Bot` running on `Cloudflare Workers`.

## 🔒 Security

- Secrets are stored in GitHub Actions secrets and Cloudflare Worker secrets.
- Telegram webhook requests are validated using the secret-token header.
- Admin actions are restricted to the configured admin Telegram ID.
- Roll-number ownership is checked against the registered Telegram account.
- Never commit bot tokens, webhook secrets, admin IDs or Cloudflare API tokens.

---

## 🌟 Built to make student support simpler

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&height=2&color=0:2563eb,100:06b6d4" width="100%" alt="" />

### Have an idea? Let's build it.

I enjoy turning ideas into useful products through **automation, AI, cloud technology and software engineering**.

Whether you have a project idea, want to collaborate, or simply want to discuss technology — let's connect and create something meaningful.

<p>
  <a href="https://github.com/Abhilash-nallam"><img src="https://img.shields.io/badge/GitHub-Abhilash--nallam-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub profile" /></a>
  <a href="https://portfolio-ten-mocha-25.vercel.app/"><img src="https://img.shields.io/badge/Portfolio-Explore%20my%20work-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Portfolio" /></a>
  <a href="mailto:abhilashnallam1@gmail.com"><img src="https://img.shields.io/badge/Email-Let's%20talk-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>
</p>

**LinkedIn:** Add your profile link here once available.

<sub>Designed with purpose · Built with code · Improved through ideas</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&section=footer&height=100&color=0:0f172a,100:1d4ed8" width="100%" alt="" />

</div>
