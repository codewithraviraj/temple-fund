import { CONFIG, formatINR } from "../src/data/config.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const message =
    typeof request.body?.message === "string"
      ? request.body.message.trim()
      : "";
  const language = request.body?.language === "hi" ? "hi" : "en";

  if (!message) {
    return response.status(400).json({ error: "A message is required." });
  }

  if (message.length > 600) {
    return response.status(400).json({
      error: "Please keep your question under 600 characters.",
    });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return response.status(503).json({
      error: "Chat is temporarily unavailable.",
    });
  }

  const templeFacts = [
    `Temple name: ${CONFIG.templeName}`,
    `Address: ${CONFIG.address}, ${CONFIG.location}`,
    `Phone: ${CONFIG.phone}`,
    `Email: ${CONFIG.contactEmail}`,
    "Morning darshan: 6:00 AM to 11:00 AM",
    "Evening darshan: 4:30 PM to 8:30 PM",
    "Annadanam: 12:30 PM to 2:00 PM",
    `Campaign goal: ${formatINR(CONFIG.campaign.goal)}`,
    `Campaign raised: ${formatINR(CONFIG.campaign.raised)}`,
    `Campaign end date: ${CONFIG.campaign.endDate}`,
    "Seva options: temple restoration, Annadanam, Veda Pathashala, Nitya Deepa Seva, and construction material sponsorship",
    "The trust has 80G registration AALTM3858MF20261, valid from 21 December 2026 to 21 December 2029. Eligible donors may request an 80G receipt.",
  ].join("\n");

  const systemPrompt =
    language === "hi"
      ? `आप केवल इस मंदिर वेबसाइट के सहायक हैं। नीचे दिए मंदिर तथ्य ही सत्य माने जाएं। इन तथ्यों से बाहर अनुमान न लगाएं। संक्षिप्त, विनम्र उत्तर दें और उत्तर हमेशा हिंदी में दें। निजी जानकारी, OTP, UPI PIN, पासवर्ड, Aadhaar, PAN या भुगतान विवरण न मांगें। 80G की पात्रता या अतिरिक्त कर लाभ की व्यापक कानूनी गारंटी न दें। अनिश्चित स्थिति में मंदिर ट्रस्ट से संपर्क करने को कहें।\n\nमंदिर तथ्य:\n${templeFacts}`
      : `You are only a website assistant for this temple. Use only the temple facts below as truth. Do not invent facts outside this context. Answer briefly and politely in English. Never ask for passwords, OTPs, UPI PINs, Aadhaar, PAN, or payment details. Do not provide broad legal guarantees beyond the stated 80G registration and validity. When uncertain, direct the visitor to contact the temple trust.\n\nTemple facts:\n${templeFacts}`;

  try {
    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          temperature: 0.2,
          max_tokens: 220,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
        }),
      },
    );

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error("Groq chat request failed:", groqResponse.status, errorText);
      return response.status(503).json({
        error: "Chat is temporarily unavailable.",
      });
    }

    const result = await groqResponse.json();
    const reply =
      typeof result.choices?.[0]?.message?.content === "string"
        ? result.choices[0].message.content.trim()
        : "";

    if (!reply) {
      return response.status(502).json({
        error: "The assistant could not answer that question.",
      });
    }

    return response.status(200).json({ reply });
  } catch (error) {
    console.error("Could not process the temple chat request:", error);
    return response.status(500).json({
      error: "Could not process the chat request.",
    });
  }
}
