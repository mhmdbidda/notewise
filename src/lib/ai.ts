import { GoogleGenAI } from "@google/genai";

export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export async function generateJson(prompt: string) {
  const ai = getGeminiClient();
  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    input: prompt,
    response_format: { type: "text", mime_type: "application/json" },
    store: false,
  });
  const text = response.output_text?.trim();
  if (!text) throw new Error("Gemini returned an empty response.");
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned);
}
