require("dotenv").config();
const express = require("express");
const line = require("@line/bot-sdk");
const fs = require("fs");
const path = require("path");

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};
const client = new line.messagingApi.MessagingApiClient({ channelAccessToken: config.channelAccessToken });
const blobClient = new line.messagingApi.MessagingApiBlobClient({ channelAccessToken: config.channelAccessToken });
const app = express();

app.post("/webhook", line.middleware(config), async (req, res) => {
  res.status(200).json({ status: "ok" });
  await Promise.all(req.body.events.map(handleEvent));
});

app.get("/", (req, res) => res.json({ status: "LINE Webhook running ✅" }));

async function handleEvent(event) {
  if (event.type !== "message") return;
  const { message, replyToken, source } = event;
  if (message.type === "text") {
    await client.replyMessage({ replyToken, messages: [{ type: "text", text: `รับข้อความแล้ว: "${message.text}"` }] });
  } else if (message.type === "image") {
    const stream = await blobClient.getMessageContent(message.id);
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const size = Buffer.concat(chunks).length;
    await client.replyMessage({ replyToken, messages: [{ type: "text", text: `รับรูปภาพแล้ว 📸 (${(size/1024).toFixed(1)} KB)` }] });
  }
}

app.listen(process.env.PORT || 3000, () => console.log("🚀 Server ready"));
