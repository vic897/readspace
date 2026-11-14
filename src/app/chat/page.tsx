"use client";

import { useState, useRef, useEffect } from "react";
import AppShell from "@/components/AppShell";
import { useChatStore, useAuthStore } from "@/store";
import {
  Bot,
  Send,
  Loader2,
  Trash2,
  BookOpen,
  Sparkles,
  User,
  ChevronDown,
} from "lucide-react";
import axios from "axios";

const QUICK_PROMPTS = [
  { label: "Recommend a book", prompt: "Can you recommend a great book for me? Tell me a bit about it." },
  { label: "Summarize a classic", prompt: "Give me a brief summary of 'Pride and Prejudice' by Jane Austen." },
  { label: "Best sci-fi novels", prompt: "What are the top 5 science fiction novels I should read?" },
  { label: "Reading tips", prompt: "What are some effective strategies to read more books per month?" },
  { label: "Book vs movie", prompt: "Which books are better than their movie adaptations?" },
  { label: "Hidden gems", prompt: "What are some underrated books that deserve more attention?" },
];

export default function ChatPage() {
  const { messages, isLoading, addMessage, setLoading, clearMessages } = useChatStore();
  const { token, isAuthenticated } = useAuthStore();
  const [input, setInput] = useState("");
  const [context, setContext] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    if (!isAuthenticated) {
      addMessage({
        id: Date.now().toString(),
        role: "assistant",
        content: "Please sign in to have a conversation with the Liberium AI Reading Assistant.",
        timestamp: new Date(),
      });
      return;
    }

    const userMsg = {
      id: Date.now().toString(),
      role: "user" as const,
      content: text.trim(),
      timestamp: new Date(),
    };
    addMessage(userMsg);
    setInput("");
    setLoading(true);

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const { data } = await axios.post(
        "/api/ai/chat",
        {
          message: text.trim(),
          context: context || undefined,
          history,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: data.data.reply,
        timestamp: new Date(),
      };
      addMessage(aiMsg);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error ||
        "Sorry, I encountered an error connecting to the reading assistant. Please try again.";
      addMessage({
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: errorMsg,
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <AppShell>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          padding: 0,
        }}
      >
        {/* Header */}
        <div
          className="glass"
          style={{
            padding: "20px 32px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                background: "var(--gradient-purple)",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Bot size={22} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>
                AI Reading Assistant
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 7,
                    height: 7,
                    background: "#22c55e",
                    borderRadius: "50%",
                    animation: "pulse 2s infinite",
                  }}
                />
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Powered by LLaMA / Ollama
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {/* Book context input */}
            <div style={{ position: "relative" }}>
              <BookOpen
                size={14}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                className="input"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Book context (optional)..."
                style={{ paddingLeft: 30, fontSize: 12, height: 36, width: 220 }}
              />
            </div>
            <button
              className="btn-ghost"
              onClick={clearMessages}
              style={{ padding: "8px 14px", fontSize: 13 }}
              title="Clear conversation"
            >
              <Trash2 size={14} />
              Clear
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {messages.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 20px" }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  background: "var(--gradient-purple)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                  boxShadow: "var(--glow-purple)",
                }}
              >
                <Sparkles size={32} color="white" />
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>
                Your AI Reading Assistant
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.6, maxWidth: 460, margin: "0 auto 32px" }}>
                Ask me anything about books — I can summarize, recommend, analyze, and discuss literature with you.
              </p>

              {/* Quick prompts */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                  gap: 12,
                  maxWidth: 700,
                  margin: "0 auto",
                  textAlign: "left",
                }}
              >
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp.label}
                    onClick={() => sendMessage(qp.prompt)}
                    className="card"
                    style={{
                      padding: "14px 16px",
                      cursor: "pointer",
                      border: "1px solid var(--border)",
                      background: "var(--bg-card)",
                      color: "var(--text-secondary)",
                      fontSize: 13,
                      textAlign: "left",
                      borderRadius: 12,
                    }}
                  >
                    <p style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: 4, fontSize: 13 }}>
                      {qp.label}
                    </p>
                    <p style={{ fontSize: 11, lineHeight: 1.4 }}>
                      {qp.prompt.substring(0, 60)}...
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className="fade-in"
              style={{
                display: "flex",
                gap: 14,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-start",
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    msg.role === "user"
                      ? "var(--gradient-purple)"
                      : "linear-gradient(135deg, #1a1a2e, #16213e)",
                  border:
                    msg.role === "assistant"
                      ? "1px solid var(--border-strong)"
                      : "none",
                }}
              >
                {msg.role === "user" ? (
                  <User size={18} color="white" />
                ) : (
                  <Bot size={18} color="var(--brand-purple-light)" />
                )}
              </div>

              {/* Bubble */}
              <div
                style={{
                  maxWidth: "72%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    background:
                      msg.role === "user"
                        ? "var(--gradient-purple)"
                        : "var(--bg-card)",
                    border:
                      msg.role === "assistant"
                        ? "1px solid var(--border)"
                        : "none",
                    borderRadius:
                      msg.role === "user"
                        ? "18px 4px 18px 18px"
                        : "4px 18px 18px 18px",
                    padding: "14px 18px",
                    lineHeight: 1.65,
                    fontSize: 14,
                    color:
                      msg.role === "user" ? "white" : "var(--text-primary)",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {msg.content}
                </div>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #1a1a2e, #16213e)",
                  border: "1px solid var(--border-strong)",
                }}
              >
                <Bot size={18} color="var(--brand-purple-light)" />
              </div>
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "4px 18px 18px 18px",
                  padding: "16px 20px",
                  display: "flex",
                  gap: 5,
                  alignItems: "center",
                }}
              >
                <div className="typing-dot" style={{ width: 7, height: 7, background: "var(--brand-purple-light)", borderRadius: "50%" }} />
                <div className="typing-dot" style={{ width: 7, height: 7, background: "var(--brand-purple-light)", borderRadius: "50%" }} />
                <div className="typing-dot" style={{ width: 7, height: 7, background: "var(--brand-purple-light)", borderRadius: "50%" }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          className="glass"
          style={{
            padding: "16px 32px",
            borderTop: "1px solid var(--border)",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
              background: "var(--bg-card)",
              border: "1px solid var(--border-strong)",
              borderRadius: 16,
              padding: "8px 8px 8px 16px",
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about books, request summaries, get recommendations..."
              rows={1}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                fontSize: 14,
                fontFamily: "inherit",
                resize: "none",
                maxHeight: 120,
                lineHeight: 1.5,
                padding: "8px 0",
              }}
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = "auto";
                t.style.height = Math.min(t.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="btn-primary"
              style={{ padding: "10px", borderRadius: 10, flexShrink: 0 }}
            >
              {isLoading ? (
                <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
          <p style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", marginTop: 8 }}>
            Press Enter to send · Shift+Enter for new line · Powered by Ollama / Groq
          </p>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes pulse { 0%,100%{opacity:1}50%{opacity:0.5} }`}</style>
    </AppShell>
  );
}
