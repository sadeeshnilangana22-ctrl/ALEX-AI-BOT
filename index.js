
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@whiskeysockets/baileys";

import pino from "pino";

const BOT_NAME = "ALEX AI";
const OWNER_NAME = "Sadeesh";
const PREFIX = ".";

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["ALEX AI", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "connecting") {
      console.log("ALEX AI Connecting...");
    }

    if (connection === "open") {
      console.log("ALEX AI Connected Successfully!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        startBot();
      } else {
        console.log("Please login again.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (!text.startsWith(PREFIX)) return;

    const args = text.slice(1).trim().split(/\s+/);
    const command = args.shift()?.toLowerCase();

    if (command === "ping") {
      await sock.sendMessage(from, {
        text: "🏓 PONG!\nALEX AI is Online! ⚡"
      });
    }

    else if (command === "menu") {
      await sock.sendMessage(from, {
        text: `╭━━━〔 ${BOT_NAME} 〕━━━╮

👑 Owner: ${OWNER_NAME}

⚡ BASIC COMMANDS

➤ .ping
➤ .menu
➤ .owner

╰━━━━━━━━━━━━━━━━╯
🔥 Powered by ALEX AI`
      });
    }

    else if (command === "owner") {
      await sock.sendMessage(from, {
        text: `👑 Bot Owner: ${OWNER_NAME}\n🤖 Bot: ${BOT_NAME}`
      });
    }
  });
}

startBot().catch(console.error);
