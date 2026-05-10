import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/apiResponse";

/**
 * POST /api/ai/chat
 * Body: { message: string, context?: string, history?: {role, content}[] }
 *
 * Tries Ollama first, then falls back to Groq (free tier).
 */
export async function POST(req: NextRequest) {
  try {
    const { message, context, history = [] } = await req.json();

    if (!message?.trim()) {
      return errorResponse("Message is required");
    }

    const systemPrompt = `You are a helpful AI reading assistant for a Digital Reading Platform.
You help users with:
- Book summaries and explanations
- Book recommendations
- Literary analysis and discussions
- Answering questions about books and authors
- General friendly conversation about reading and literature

${context ? `Current book context: ${context}` : ""}

Be friendly, knowledgeable, and enthusiastic about books. Keep responses concise but informative.`;

    // Format conversation history
    const messages = [
      { role: "system", content: systemPrompt },
      ...history.slice(-10), // Keep last 10 messages for context
      { role: "user", content: message },
    ];

    // Try Ollama first (local)
    const ollamaUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    const ollamaModel = process.env.OLLAMA_MODEL || "llama3.2";

    try {
      const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollamaModel,
          messages,
          stream: false,
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (ollamaRes.ok) {
        const data = await ollamaRes.json();
        const reply = data.message?.content || data.response || "";
        if (reply) {
          return successResponse({ reply, provider: "ollama" });
        }
      }
    } catch {
      console.log("[AI/Chat] Ollama unavailable, trying fallback...");
    }

    // Fallback: Groq (free, fast, high quality)
    const groqApiKey = process.env.GROQ_API_KEY;
    if (groqApiKey) {
      const groqRes = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages,
            max_tokens: 1024,
            temperature: 0.7,
          }),
          signal: AbortSignal.timeout(30000),
        }
      );

      if (groqRes.ok) {
        const data = await groqRes.json();
        const reply = data.choices?.[0]?.message?.content || "";
        if (reply) {
          return successResponse({ reply, provider: "groq" });
        }
      } else {
        const err = await groqRes.text();
        console.error("[AI/Chat] Groq error:", err);
      }
    }

    // Demo fallback response when no LLM is configured
    const demoReplies = [
      "I'd love to help! To unlock full AI capabilities, please configure Ollama locally or add a GROQ_API_KEY to your .env.local file. Groq offers a free tier with powerful LLaMA models!",
      "Great question about books! To get personalized AI responses, set up either Ollama (local LLM) or Groq API (free cloud LLM) in your environment configuration.",
      "As your reading assistant, I can help with summaries, recommendations, and analysis. Please configure an LLM provider (Ollama or Groq) to enable full AI features.",
    ];

    const randomReply = demoReplies[Math.floor(Math.random() * demoReplies.length)];
    return successResponse({ reply: randomReply, provider: "demo" });
  } catch (err) {
    console.error("[AI/Chat]", err);
    return errorResponse("Failed to get AI response", 500);
  }
}
