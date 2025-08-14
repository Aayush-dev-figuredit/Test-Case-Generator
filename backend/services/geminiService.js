// services/geminiService.js
require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- Key / model setup ---
const API_KEY = process.env.GEMINI_API_KEY; // strip accidental quotes
if (!API_KEY || !API_KEY.startsWith("AIza")) {
  throw new Error("Invalid GEMINI_API_KEY. Check your .env and restart the server.");
}

const MODEL_ID = process.env.GEMINI_MODEL || "gemini-2.0-flash"; // or "gemini-2.5-pro"
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: MODEL_ID });

// --- Helpers ---
/** Generate raw text (use for code generation step) */
async function askGeminiText(prompt) {
  const res = await model.generateContent(prompt);
  return res?.response?.text?.() ?? "";
}

/** Generate array of short lines (use for summary step) */
async function askGeminiSummaries(prompt) {
  const text = await askGeminiText(prompt);
  return text
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
}

module.exports = { askGeminiText, askGeminiSummaries };
