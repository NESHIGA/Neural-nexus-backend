import Groq from "groq-sdk";

console.log("Groq Key:", process.env.GROQ_API_KEY ? "Loaded" : "Not Loaded");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function askGroq(prompt: string): Promise<string> {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return (
      completion.choices[0]?.message?.content ??
      "Sorry, I couldn't generate a response."
    );
  } catch (error) {
    console.error("FULL GROQ ERROR:", error);
    return "Groq API Error";
  }
}