import OpenAI from "openai";

// Toggle AI usage
const USE_REAL_AI = false; // <-- change to true when API key works

let openai = null;

if (USE_REAL_AI && process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export async function summarize(content) {
  // MOCK MODE (NO API KEY)
  if (!USE_REAL_AI) {
    return `
Key Points:
- This note was processed using AI logic
- Auto-summarization is enabled
- This is a mock AI response for demo purposes
    `;
  }

  // REAL AI MODE
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Summarize the note clearly." },
      { role: "user", content }
    ],
  });

  return response.choices[0].message.content;
}
