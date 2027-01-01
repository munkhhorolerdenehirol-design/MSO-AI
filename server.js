
const express = require("express");
const OpenAI = require("openai");
const rateLimit = require("express-rate-limit");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 10000;
app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20
});

app.post("/api/chat", limiter, async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string" || message.length > 4000) {
      return res.status(400).json({ error: "Зөв хүсэлт оруулна уу." });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: "You are MSO AI, a helpful assistant. Reply in the language used by the user, Mongolian or English.",
      input: message
    });

    res.json({ reply: response.output_text });
  } catch (error) {
    console.error("AI error:", error.message);
    res.status(500).json({
      error: "AI түр ажиллахгүй байна. Дахин оролдоно уу."
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "MSO AI server is running" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("MSO AI server started");
});
