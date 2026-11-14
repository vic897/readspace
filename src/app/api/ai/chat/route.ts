import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/apiResponse";

// In-memory sliding window rate limiter (per-user, single-process)
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 20;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(userId);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  record.count += 1;
  return true;
}

/**
 * POST /api/ai/chat
 * Body: { message: string, context?: string, history?: {role, content}[] }
 *
 * Authenticated AI assistant with rate limiting.
 * Cascades from Ollama (local) to Groq (cloud) with demo fallback.
 */
export async function POST(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return errorResponse("Unauthorized: Please sign in to use the AI Reading Assistant", 401);
    }

    if (!checkRateLimit(authUser.userId)) {
      return errorResponse("Too many requests. Please wait a moment before sending more messages.", 429);
    }

    const body = await req.json();
    const { message, context, history = [] } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return errorResponse("Message is required", 400);
    }

    if (message.length > 2000) {
      return errorResponse("Message too long (max 2000 characters)", 400);
    }

    if (context && (typeof context !== "string" || context.length > 4000)) {
      return errorResponse("Context too long (max 4000 characters)", 400);
    }

    const systemPrompt = `You are a knowledgeable, thoughtful AI reading companion for Liberium, a calm digital sanctuary for readers.
You help readers with:
- Book summaries, character analysis, and literary themes
- Historical and contextual insights
- Clear explanations of complex passages and vocabulary
- Thoughtful reading recommendations

${context ? `Current book context: ${context.substring(0, 2000)}` : ""}

Be calm, insightful, and knowledgeable about literature. Keep responses concise, elegant, and focused on the book.`;

    // Format sanitized conversation history (last 10 messages)
    const sanitizedHistory = Array.isArray(history)
      ? history
          .slice(-10)
          .filter((m: any) => m && typeof m.content === "string")
          .map((m: any) => ({
            role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
            content: String(m.content).substring(0, 2000),
          }))
      : [];

    const messages = [
      { role: "system", content: systemPrompt },
      ...sanitizedHistory,
      { role: "user", content: message.trim() },
    ];

    // Try Ollama first (local LLM) with a responsive 6s timeout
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
        signal: AbortSignal.timeout(6000),
      });

      if (ollamaRes.ok) {
        const data = await ollamaRes.json();
        const reply = data.message?.content || data.response || "";
        if (reply) {
          return successResponse({ reply, provider: "ollama" });
        }
      }
    } catch {
      // Ollama offline or timed out, proceed to cloud fallback
    }

    // Fallback: Groq Cloud API (fast, high quality)
    const groqApiKey = process.env.GROQ_API_KEY;
    if (groqApiKey) {
      try {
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
            signal: AbortSignal.timeout(15000),
          }
        );

        if (groqRes.ok) {
          const data = await groqRes.json();
          const reply = data.choices?.[0]?.message?.content || "";
          if (reply) {
            return successResponse({ reply, provider: "groq" });
          }
        } else {
          console.error("[AI/Chat] Groq API returned non-OK status:", groqRes.status);
        }
      } catch (groqErr) {
        console.error("[AI/Chat] Groq connection error:", groqErr);
      }
    }

    // Informative fallback response when no LLM provider is active
    const demoReplies = [
      "I'd love to help explore this book! To unlock full AI capabilities in Liberium, please run Ollama locally or configure a GROQ_API_KEY in your environment.",
      "As your Liberium reading companion, I can summarize chapters, clarify historical themes, and explain literary devices once an LLM provider (Ollama or Groq) is connected.",
      "Great question about books! To enable interactive literary analysis, set up Ollama locally or add your Groq API key to your configuration.",
    ];

    const randomReply = demoReplies[Math.floor(Math.random() * demoReplies.length)];
    return successResponse({ reply: randomReply, provider: "demo" });
  } catch (err) {
    console.error("[AI/Chat]", err);
    return errorResponse("Failed to process reading assistant request", 500);
  }
}
