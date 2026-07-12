import { GoogleGenAI } from "@google/genai";
console.log("Gemini Key:", process.env.GEMINI_API_KEY ? "Loaded" : "Not Loaded");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function askGemini(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-001",
      contents: prompt,
    });

    console.log("Gemini Response:", response);

    return response.text || "No response from Gemini";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gemini API Error";
  }
}