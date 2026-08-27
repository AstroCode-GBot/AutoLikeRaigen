const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const cron = require('node-cron');
const express = require('express');

// Configuration
const BOT_TOKEN = '8924708863:AAET8WiRPC_VhmBmo_Z5WQq5oqCmALAvN4A';
const ADMIN_IDS = [5684263622, 6434652846];
const TARGET_API = 'https://raigen.site/x11/fflike/user.php?page=api&action=like&uid=3702453104&server_name=BD&key=FF-A76B15320812CFFC';

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Render requirement: Simple Web Server to keep it active
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Bot is running continuously on Render!');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

// Function to call the API and notify Admins
async function triggerApiCall(isManual = false) {
  try {
    const response = await axios.get(TARGET_API);
    const data = typeof response.data === 'object' ? JSON.stringify(response.data, null, 2) : response.data;
    
    const message = `${isManual ? '⚡ *Manual Trigger Success*' : '⏰ *Automated 24h Update*'}\n\n*Response:* \n\`\`\`json\n${data}\n\`\`\``;

    ADMIN_IDS.forEach(id => {
      bot.sendMessage(id, message, { parse_mode: 'Markdown' }).catch(err => console.error(`Failed sending to ${id}:`, err.message));
    });
  } catch (error) {
    const errorMsg = `❌ *API Call Failed*\n\nError: ${error.message}`;
    ADMIN_IDS.forEach(id => {
      bot.sendMessage(id, errorMsg, { parse_mode: 'Markdown' }).catch(err => console.error(`Failed sending to ${id}:`, err.message));
    });
  }
}

// Schedule Job: Executes every 24 hours at midnight (00:00)
cron.schedule('0 0 * * *', () => {
  triggerApiCall(false);
});

// Bot Commands
bot.onText(/\/start/, (msg) => {
  if (ADMIN_IDS.includes(msg.chat.id)) {
    bot.sendMessage(msg.chat.id, "👋 Hello Admin! Bot active ache. Protiti 24h por por automatic API call hobe.\n\nManual call er jonno type korun: /run");
  } else {
    bot.sendMessage(msg.chat.id, "⛔ Access Denied.");
  }
});

// Manual Run Command for Admins
bot.onText(/\/run/, (msg) => {
  if (ADMIN_IDS.includes(msg.chat.id)) {
    bot.sendMessage(msg.chat.id, "🔄 Fetching API Response...");
    triggerApiCall(true);
  }
});
