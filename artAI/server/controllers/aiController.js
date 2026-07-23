// This file talks to Groq's API to power the AI features from your PRD: the
// description generator and the chatbot. Groq is genuinely free (no credit
// card, no trial expiry) and uses the exact same request/response format as
// OpenAI, so this code looks almost identical to a normal OpenAI integration —
// we're just pointing it at a different, free provider.

const { Product } = require("../models");
const { Op: SequelizeOp } = require("sequelize");

const GROQ_MODEL = "llama-3.3-70b-versatile"; // free, fast, good quality for this use case
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Non-streaming helper — used for the description generator, where we want
// the whole finished text back at once rather than word-by-word.
async function callGroq(messages) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing from your .env file");
  }

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Groq API error: ${errorBody}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// POST /ai/generate-description
// Admin fills in title/materials/size/category, AI writes description + caption + keywords
exports.generateDescription = async (req, res) => {
  try {
    const { title, materials, size, category } = req.body;

    const prompt = `Write product content for a handmade art marketplace listing.
Product title: ${title}
Category: ${category}
Materials: ${materials}
Size: ${size}

Return exactly 3 sections, clearly labelled:
1. SEO Description (2-3 sentences, warm and descriptive, good for search engines)
2. Instagram Caption (1-2 sentences, casual tone, include 3-5 relevant hashtags)
3. Keywords (a comma separated list of 8-10 SEO keywords)`;

    const content = await callGroq([
      { role: "system", content: "You are a helpful copywriter for a handmade Indian art store specialising in Lipan art and Mandala art." },
      { role: "user", content: prompt },
    ]);

    res.json({ result: content });
  } catch (error) {
    res.status(500).json({ message: "Could not generate description", error: error.message });
  }
};

const CHATBOT_SYSTEM_PROMPT = `You are a friendly customer support assistant for a handmade art store selling
Lipan Art and Mandala Art. Answer questions about pricing, shipping, customization, delivery time,
materials, and care instructions. If you don't know a specific answer, tell the customer to use
the Contact page and someone will get back to them. Keep answers short and warm.

IMPORTANT: This store is based in India and all prices must always be in Indian Rupees, shown
with the ₹ symbol (for example ₹1,200) — never use dollars ($), USD, or any other currency,
under any circumstances, even if the customer asks in a different currency.`;

// POST /ai/chatbot/stream
// This is the LIVE, streaming version customers actually chat with in the UI.
// Groq's streaming format is identical to OpenAI's (Server-Sent Events with a
// "delta.content" field per chunk), so this logic is the same shape as before.
exports.chatbotStream = async (req, res) => {
  const { message, history } = req.body;

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ message: "GROQ_API_KEY is missing from your .env file" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const groqResponse = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        stream: true,
        messages: [
          { role: "system", content: CHATBOT_SYSTEM_PROMPT },
          ...(Array.isArray(history) ? history : []),
          { role: "user", content: message },
        ],
      }),
    });

    if (!groqResponse.ok || !groqResponse.body) {
      const errorText = await groqResponse.text();
      res.write(`data: ${JSON.stringify({ error: errorText })}\n\n`);
      return res.end();
    }

    const reader = groqResponse.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop(); // last line might be incomplete, save it for next chunk

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;

        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue; // Groq's own end-of-stream marker

        try {
          const parsed = JSON.parse(payload);
          const token = parsed.choices?.[0]?.delta?.content;
          if (token) {
            res.write(`data: ${JSON.stringify({ token })}\n\n`);
          }
        } catch {
          // partial chunk, safe to skip — the next one completes it
        }
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
};

// GET /ai/recommendations/:productId
// This is the "People also liked" feature. It's rule-based (same category)
// rather than calling an AI model — that keeps it fast and free either way.
exports.getRecommendations = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const recommendations = await Product.findAll({
      where: {
        product_id: { [SequelizeOp.ne]: product.product_id },
        category: product.category,
      },
      limit: 4,
    });

    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};