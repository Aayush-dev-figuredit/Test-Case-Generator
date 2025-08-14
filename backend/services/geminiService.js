import { GoogleGenerativeAI } from "@google/generative-ai";

const ai = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

export async function askGemini(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: prompt,
  });

  // Return the first candidate's content
  return response.candidates[0].content;
}
