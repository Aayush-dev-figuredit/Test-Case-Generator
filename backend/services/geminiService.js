const { GoogleGenerativeAI }=require( "@google/generative-ai");
require('dotenv').config();


const API_KEY = (process.env.GEMINI_API_KEY || "").trim();
if (!API_KEY || !API_KEY.startsWith("AIza")) {
  // Prevents confusing 400s from Google later
  throw new Error("Invalid GEMINI_API_KEY. Check your .env and restart the server.");
}
const genAI = new GoogleGenerativeAI(API_KEY);

// Return an array of short summaries
async function askGemini(prompt) {
  // Prefer using getGenerativeModel()
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  // Either pass a plain string prompt or structured "contents"
  const result = await model.generateContent(prompt);

  // Suggested: turn model output into text lines
  const text = result?.response?.text?.() ?? "";
  // split into non-empty lines as your "summaries"
  const summaries = text
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  return summaries;
}

module.exports = askGemini;
