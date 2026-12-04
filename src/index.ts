export interface Env {
  DB: D1Database;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  ADMIN_TELEGRAM_ID: string;
}

interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramMessage {
  chat: { id: number; type: string };
  from?: TelegramUser;
  text?: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

interface UserProfile {
  user_chat_id: string;
  roll_number: string;
  first_name: string;
  last_name: string;
  username: string;
}

interface Ticket {
  ticket_code: string;
  user_chat_id: string;
  telegram_user_id: string;
  user_name: string;
  username: string;
  roll_number: string;
  message: string;
  status: "open" | "closed";
  created_at: string;
  updated_at: string;
  replied_at?: string | null;
  closed_at?: string | null;
}

const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

function cleanText(value: string, max = 3500): string {
  return Array.from(value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ""))
    .slice(0, max)
    .join("");
}

function nowIst(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")} ${value("hour")}:${value("minute")}:${value("second")} IST`;
}

async function telegramApi(env: Env, method: string, payload: Record<string, unknown>): Promise<any> {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data: any = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    console.error("Telegram API request failed", { method, status: response.status, description: data?.description });
    return { ok: false, description: data?.description ?? `HTTP ${response.status}` };
  }
  return data;
}

async function sendText(env: Env, chatId: string | number, text: string): Promise<any> {
  return telegramApi(env, "sendMessage", {
    chat_id: chatId,
    text,
    link_preview_options: { is_disabled: true },
  });
}

function isAdmin(env: Env, fromId: string, chatType: string): boolean {
  return chatType === "private" && fromId === env.ADMIN_TELEGRAM_ID;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

async function getUserProfile(db: D1Database, chatId: string): Promise<UserProfile | null> {
  return db.prepare("SELECT * FROM support_users WHERE user_chat_id = ?")
    .bind(chatId).first<UserProfile>();
}

async function saveUserProfile(db: D1Database, chatId: string, roll: string, user: TelegramUser): Promise<void> {
  const now = nowIst();
  await db.prepare(`
    INSERT INTO support_users (user_chat_id, roll_number, first_name, last_name, username, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_chat_id) DO UPDATE SET
      roll_number = excluded.roll_number,
      first_name = excluded.first_name,
      last_name = excluded.last_name,
      username = excluded.username,
      updated_at = excluded.updated_at
  `).bind(
    chatId, roll,
    cleanText(user.first_name ?? "", 80),
    cleanText(user.last_name ?? "", 80),
    cleanText(user.username ?? "", 80),
    now, now,
  ).run();
}

async function getTicket(db: D1Database, code: string): Promise<Ticket | null> {
  return db.prepare("SELECT * FROM support_tickets WHERE ticket_code = ?")
    .bind(code).first<Ticket>();
}

async function addReply(db: D1Database, code: string, sender: "admin" | "user", message: string): Promise<void> {
  await db.prepare(
    "INSERT INTO support_replies (ticket_code, sender_type, message, created_at) VALUES (?, ?, ?, ?)",
  ).bind(code, sender, message, nowIst()).run();
}

async function handleTelegramMessage(env: Env, message: TelegramMessage): Promise<void> {
  const chatId = String(message.chat?.id ?? "");
  const fromId = String(message.from?.id ?? "");
  const chatType = message.chat?.type ?? "";
  const text = (message.text ?? "").trim();
  const user = message.from;
  if (!chatId || !fromId || !user || chatType !== "private" || !text) return;

  const admin = isAdmin(env, fromId, chatType);

  if (/^\/start(?:@\w+)?(?:\s|$)/i.test(text)) {
    if (!admin) {
      const profile = await getUserProfile(env.DB, chatId);
      if (profile) {
        await sendText(env, chatId, `👋 Welcome to BitsResources Support!\n\nYour roll number: ${profile.roll_number}\nSend your support issue as a message. Each request will be listed with its date and status.\n\nTo change your roll number, send /change_roll. Never send passwords or OTPs.`);
      } else {
        await sendText(env, chatId, "👋 Welcome to BitsResources Support!\n\nFirst, enter your BITSResources roll number (example: 24C31A66XX). You must enter it before sending a support issue.\n\nNever send passwords or OTPs.");
      }
    } else {
      await sendText(env, chatId, "Admin commands:\n/tickets - latest tickets first\n/reply TICKET_ID your message\n/close TICKET_ID");
    }
    return;
  }

  if (/^\/change_roll(?:@\w+)?$/i.test(text) && !admin) {
    await env.DB.prepare("DELETE FROM support_users WHERE user_chat_id = ?").bind(chatId).run();
    await sendText(env, chatId, "Please enter your roll number (example: 24C31A66XX) to continue.");
    return;
  }

  if (/^\/help(?:@\w+)?$/i.test(text)) {
    await sendText(env, chatId, "BitsResources Support\n\nEnter your roll number first, then send your issue.\nEach request appears with date and status; newest tickets are listed first.\nDo not send passwords or OTPs.");
    return;
  }

  if (/^\/tickets(?:@\w+)?$/i.test(text)) {
    if (!admin) { await sendText(env, chatId, "Admin only command."); return; }
    const result = await env.DB.prepare(
      "SELECT * FROM support_tickets ORDER BY created_at DESC LIMIT 20",
    ).all<Ticket>();
    const rows = result.results ?? [];
    if (!rows.length) { await sendText(env, chatId, "No tickets yet."); return; }
    const output = rows.map((ticket) =>
      `Roll / Ticket ID: ${ticket.roll_number || ticket.ticket_code || "Not recorded"}\nTelegram ID: ${ticket.telegram_user_id || ticket.user_chat_id || "Unknown"}\nDate/time: ${ticket.updated_at || ticket.created_at || "Unknown"}\nStatus: ${(ticket.status || "unknown").toUpperCase()}\nConversation:\n${cleanText(ticket.message ?? "", 900)}`,
    );
    await sendText(env, chatId, "🗂 LATEST SUPPORT TICKETS (newest first)\n\n" + output.join("\n\n────────────\n\n"));
    return;
  }

  const ticketPattern = "((?:BR-\\d{8}-[A-F0-9]{6})|[A-Z0-9]{8,12})";
  const replyMatch = text.match(new RegExp("^/reply(?:@\\w+)?\\s+" + ticketPattern + "\\s+([\\s\\S]+)$", "i"));
  if (replyMatch) {
    if (!admin) { await sendText(env, chatId, "Admin only command."); return; }
    const code = replyMatch[1].toUpperCase();
    const reply = cleanText(replyMatch[2].trim());
    const ticket = await getTicket(env.DB, code);
    if (!ticket) { await sendText(env, chatId, "Ticket not found."); return; }
    const sent = await sendText(env, ticket.user_chat_id, reply);
    if (!sent?.ok) {
      await sendText(env, chatId, "❌ Reply failed. The user may not have started the bot or may have blocked it.");
      return;
    }
    await env.DB.batch([
      env.DB.prepare("INSERT INTO support_replies (ticket_code, sender_type, message, created_at) VALUES (?, 'admin', ?, ?)").bind(code, reply, nowIst()),
      env.DB.prepare("UPDATE support_tickets SET replied_at = ?, updated_at = ? WHERE ticket_code = ?").bind(nowIst(), nowIst(), code),
    ]);
    await sendText(env, chatId, `✅ Reply sent to ${code}.`);
    return;
  }

  const closeMatch = text.match(new RegExp("^/close(?:@\\w+)?\\s+" + ticketPattern + "$", "i"));
  if (closeMatch) {
    if (!admin) { await sendText(env, chatId, "Admin only command."); return; }
    const code = closeMatch[1].toUpperCase();
    const result = await env.DB.prepare(
      "UPDATE support_tickets SET status = 'closed', closed_at = ?, updated_at = ? WHERE ticket_code = ? AND status = 'open'",
    ).bind(nowIst(), nowIst(), code).run();
    await sendText(env, chatId, result.meta.changes ? "✅ Ticket closed." : "Open ticket not found.");
    return;
  }

  const statusMatch = text.match(new RegExp("^/status(?:@\\w+)?\\s+" + ticketPattern + "$", "i"));
  if (statusMatch) {
    const code = statusMatch[1].toUpperCase();
    const ticket = await getTicket(env.DB, code);
    if (!ticket || ticket.user_chat_id !== chatId) {
      await sendText(env, chatId, "Ticket not found for your Telegram account.");
      return;
    }
    await sendText(env, chatId, `Roll / Ticket ID: ${ticket.ticket_code}\nStatus: ${ticket.status}\nCreated: ${ticket.created_at}\nLast reply: ${ticket.replied_at || "Waiting for admin reply"}`);
    return;
  }

  if (admin) {
    await sendText(env, chatId, "Admin commands:\n/tickets - latest tickets first with roll, date and status\n/reply TICKET_ID your message\n/close TICKET_ID");
    return;
  }

  const profile = await getUserProfile(env.DB, chatId);
  if (!profile) {
    const roll = text.toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9]{8,12}$/.test(roll)) {
      await sendText(env, chatId, "Please enter a valid roll number using 8–12 letters/numbers (example: 24C31A66XX).");
      return;
    }
    await saveUserProfile(env.DB, chatId, roll, user);
    await sendText(env, chatId, `✅ Roll number saved: ${roll}\n\nNow send your support issue. Your requests will be recorded under this roll number with date and status.`);
    return;
  }

  const body = cleanText(text);
  const name = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  const username = cleanText(user.username ?? "", 80);
  const roll = profile.roll_number;
  const now = nowIst();
  const existing = await getTicket(env.DB, roll);

  if (existing && existing.user_chat_id !== chatId) {
    await sendText(env, chatId, "This roll number is already linked to another Telegram account. Please contact BitsResources support to verify ownership.");
    return;
  }

  const conversationEntry = `[${now}] Student: ${body}`;
  if (existing) {
    const combined = cleanText((existing.message ?? "").trim() + "\n\n" + conversationEntry, 30000);
    await env.DB.batch([
      env.DB.prepare("UPDATE support_tickets SET message = ?, updated_at = ?, status = 'open' WHERE ticket_code = ?").bind(combined, now, roll),
      env.DB.prepare("INSERT INTO support_replies (ticket_code, sender_type, message, created_at) VALUES (?, 'user', ?, ?)").bind(roll, body, now),
    ]);
  } else {
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO support_tickets
        (ticket_code, user_chat_id, telegram_user_id, user_name, username, roll_number, message, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`)
        .bind(roll, chatId, fromId, cleanText(name, 160), username, roll, conversationEntry, now, now),
      env.DB.prepare("INSERT INTO support_replies (ticket_code, sender_type, message, created_at) VALUES (?, 'user', ?, ?)").bind(roll, body, now),
    ]);
  }

  const adminText = `📩 BITSRESOURCES SUPPORT MESSAGE\n\nRoll / Ticket ID: ${roll}\nTelegram user ID: ${fromId}\nDate/time: ${now}\nStatus: OPEN\nFrom: ${name || "Telegram user"}\nUsername: ${username ? "@" + username : "(none)"}\n\nLatest message:\n${body}\n\nReply to the combined conversation:\n/reply ${roll} Your reply here\n\nClose ticket:\n/close ${roll}\n\nUse /tickets to view the full conversation.`;
  const adminResult = await sendText(env, env.ADMIN_TELEGRAM_ID, adminText);
  if (!adminResult?.ok) {
    await sendText(env, chatId, `✅ Your message was saved to your support ticket.\n\nRoll / Ticket ID: ${roll}\nDate/time: ${now}\nStatus: OPEN\n\nThe admin notification may be delayed. You can check this ticket again with /status ${roll}.`);
    return;
  }
  await sendText(env, chatId, `✅ Message added to your support ticket.\n\nRoll / Ticket ID: ${roll}\nDate/time: ${now}\nStatus: OPEN\nYour messages are combined under this roll number.\nYou'll receive the reply here.`);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "GET") {
      return json({ ok: true, service: "BitsResources Telegram Support Bot", platform: "Cloudflare Workers" });
    }
    if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

    const expected = env.TELEGRAM_WEBHOOK_SECRET;
    const provided = request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
    if (!expected || !provided || !constantTimeEqual(provided, expected)) return json({ ok: false, error: "Forbidden" }, 403);

    let update: TelegramUpdate;
    try {
      update = await request.json() as TelegramUpdate;
    } catch {
      return json({ ok: false, error: "Invalid JSON" }, 400);
    }
    if (!update || typeof update !== "object") return json({ ok: false, error: "Invalid JSON" }, 400);

    try {
      if (update.message) await handleTelegramMessage(env, update.message);
      return json({ ok: true });
    } catch (error) {
      console.error("Support webhook exception", error);
      return json({ ok: false, error: "Internal error" }, 500);
    }
  },
};
