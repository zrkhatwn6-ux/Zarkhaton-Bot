const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const { Configuration, OpenAIApi } = require("openai");

// ساخت کلاینت
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});

// راه‌اندازی OpenAI
const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

// وقتی ربات آماده شد
client.on('ready', () => {
    console.log('🔹 زرخاتون آماده است!');
});

// نمایش QR کد
client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('QR Code ساخته شد، با واتساپت اسکن کن.');
});

// دریافت پیام
client.on('message', async msg => {
    const chat = await msg.getChat();
    const message = msg.body;

    // ✅ مرحله ضدلینک
    const linkRegex = /(https?:\/\/[^\s]+)/g;
    if(linkRegex.test(message) && chat.isGroup){
        msg.reply('🚫 لینک ممنوع! لطفاً لینک نفرستید.');
        return;
    }

    // ✅ پاسخ هوشمند با ChatGPT
    try {
        const response = await openai.createChatCompletion({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a fun, cute, and sassy girl chatbot." },
                { role: "user", content: message }
            ]
        });
        const answer = response.data.choices[0].message.content;
        msg.reply(answer);
    } catch (err) {
        console.error(err);
        msg.reply("😅 یه مشکلی پیش اومد، بعداً دوباره امتحان کن.");
    }
});

// شروع کلاینت
client.initialize();
