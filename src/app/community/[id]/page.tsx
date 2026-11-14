"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import AuthModal from "@/components/AuthModal";
import { useAuthStore } from "@/store";
import {
  Send,
  Loader2,
  ArrowLeft,
  Users,
  Hash,
  MessageSquare,
  Lock,
} from "lucide-react";
import axios from "axios";
import { io, Socket } from "socket.io-client";
import Link from "next/link";

interface ChatMessage {
  _id: string;
  text: string;
  timestamp: string;
  user: { name: string; email: string; avatar: string };
}

interface Community {
  _id: string;
  name: string;
  description: string;
  members: string[];
}

let socket: Socket | null = null;

export default function CommunityRoomPage() {
  const params = useParams();
  const router = useRouter();
  const communityId = params?.id as string;

  const { isAuthenticated, token, user } = useAuthStore();
  const [community, setCommunity] = useState<Community | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [joining, setJoining] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [connected, setConnected] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Check if current user belongs to this community
  const isMember = community?.members?.some((m: any) => String(m._id || m) === user?.id) ?? false;

  // Fetch community info
  const fetchCommunity = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/community", {});
      const all: Community[] = data.data.communities || [];
      const found = all.find((c) => c._id === communityId);
      setCommunity(found || null);
    } catch (err) {
      console.error("Fetch community:", err);
    }
  }, [communityId]);

  // Fetch message history (guarded by membership)
  const fetchMessages = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await axios.get(`/api/messages/${communityId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(data.data?.messages || []);
    } catch (err: any) {
      if (err.response?.status !== 403) {
        console.error("Fetch messages:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [communityId, token]);

  const handleJoinCommunity = async () => {
    if (!token || joining) return;
    setJoining(true);
    try {
      const { data } = await axios.post(
        `/api/community/${communityId}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        if (community && user) {
          setCommunity({
            ...community,
            members: [...community.members, user.id],
          });
        }
        useAuthStore.getState().updateJoinedCommunities([
          ...(user?.joinedCommunities || []),
          communityId,
        ]);
        fetchMessages();
      }
    } catch (err) {
      console.error("Join community error:", err);
    } finally {
      setJoining(false);
    }
  };

  // Socket setup with authenticated handshake
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";

    socket = io(socketUrl, {
      path: "/api/socket",
      transports: ["websocket", "polling"],
      auth: { token },
      withCredentials: true,
    });

    socket.on("connect", () => {
      setConnected(true);
      socket?.emit("join-room", communityId);
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("receive-message", (msg: ChatMessage) => {
      setMessages((prev) => {
        // Deduplicate
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      scrollToBottom();
    });

    return () => {
      socket?.emit("leave-room", communityId);
      socket?.disconnect();
      socket = null;
    };
  }, [communityId, isAuthenticated, token]);

  useEffect(() => {
    fetchCommunity();
    fetchMessages();
  }, [fetchCommunity, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || sending || !token || !user || !isMember) return;
    const text = input.trim();
    setInput("");
    setSending(true);

    try {
      const { data } = await axios.post(
        `/api/messages/${communityId}`,
        { text },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // The REST API route authoritatively broadcasts via global.io
      // Optimistically add to state if not already delivered
      const msg = data.data.message;
      setMessages((prev) =>
        prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
      );
    } catch (err) {
      console.error("Send message:", err);
      // Restore input on error
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts: string) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const formatDate = (ts: string) =>
    new Date(ts).toLocaleDateString([], { month: "short", day: "numeric" });

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);

  const isOwnMessage = (msg: ChatMessage) =>
    msg.user?.email === user?.email;

  // Group messages by date
  type GroupedMessages = {
    [date: string]: ChatMessage[];
  };
  const grouped: GroupedMessages = messages.reduce((acc, msg) => {
    const date = new Date(msg.timestamp).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {} as GroupedMessages);

  if (!isAuthenticated) {
    return (
      <AppShell>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            gap: 20,
            padding: 40,
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Lock size={36} color="var(--text-muted)" />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>Sign in to chat</h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: 380 }}>
            You need to be logged in to participate in community discussions.
          </p>
          <button className="btn-primary" onClick={() => setAuthOpen(true)} style={{ padding: "12px 28px" }}>
            Sign In
          </button>
          <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
        {/* Header */}
        <div
          className="glass"
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link
              href="/community"
              style={{
                color: "var(--text-secondary)",
                display: "flex",
                padding: 6,
                borderRadius: 8,
                background: "var(--bg-input)",
                border: "1px solid var(--border)",
              }}
            >
              <ArrowLeft size={18} />
            </Link>
            <div
              style={{
                width: 40,
                height: 40,
                background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(37,99,235,0.3))",
                border: "1px solid rgba(124,58,237,0.3)",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Hash size={20} color="var(--brand-purple-light)" />
            </div>
            <div>
              <h1 style={{ fontSize: 16, fontWeight: 700 }}>
                {community?.name || "Loading..."}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "var(--text-muted)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: connected ? "#22c55e" : "#ef4444",
                    }}
                  />
                  {connected ? "Connected" : "Connecting..."}
                </div>
                {community && (
                  <>
                    <span>·</span>
                    <Users size={11} />
                    <span>{community.members.length} members</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6, background: "var(--bg-input)", border: "1px solid var(--border)", borderRadius: 8, padding: "6px 12px" }}>
              <MessageSquare size={13} />
              {messages.length} messages
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 0,
          }}
        >
          {loading && (
            <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
              <Loader2 size={28} color="var(--brand-purple)" style={{ animation: "spin 1s linear infinite" }} />
            </div>
          )}

          {!loading && messages.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--text-muted)" }}>
              <MessageSquare size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
              <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--text-secondary)" }}>
                No messages yet
              </p>
              <p style={{ fontSize: 13 }}>Be the first to say something!</p>
            </div>
          )}

          {Object.entries(grouped).map(([date, dayMessages]) => (
            <div key={date}>
              {/* Date divider */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  margin: "20px 0 16px",
                }}
              >
                <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    background: "var(--bg-input)",
                    border: "1px solid var(--border)",
                    borderRadius: 99,
                    padding: "3px 10px",
                  }}
                >
                  {new Date(date).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
                </span>
                <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
              </div>

              {dayMessages.map((msg, idx) => {
                const own = isOwnMessage(msg);
                const prevMsg = dayMessages[idx - 1];
                const showAvatar = !prevMsg || prevMsg.user?.email !== msg.user?.email;

                return (
                  <div
                    key={msg._id}
                    className="fade-in"
                    style={{
                      display: "flex",
                      gap: 10,
                      flexDirection: own ? "row-reverse" : "row",
                      alignItems: "flex-end",
                      marginBottom: showAvatar ? 14 : 4,
                      paddingLeft: own ? 60 : 0,
                      paddingRight: own ? 0 : 60,
                    }}
                  >
                    {/* Avatar */}
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        flexShrink: 0,
                        display: showAvatar ? "flex" : "none",
                        alignItems: "center",
                        justifyContent: "center",
                        background: own ? "var(--gradient-purple)" : "linear-gradient(135deg, #2a1a4e, #1a2a4e)",
                        border: "1px solid rgba(124,58,237,0.2)",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "white",
                        ...(showAvatar ? {} : { visibility: "hidden" }),
                      }}
                    >
                      {getInitials(msg.user?.name || "?")}
                    </div>
                    {!showAvatar && <div style={{ width: 34, flexShrink: 0 }} />}

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                        alignItems: own ? "flex-end" : "flex-start",
                        maxWidth: "75%",
                      }}
                    >
                      {showAvatar && (
                        <span style={{ fontSize: 11, color: "var(--text-muted)", paddingLeft: own ? 0 : 4, paddingRight: own ? 4 : 0 }}>
                          {own ? "You" : msg.user?.name} · {formatTime(msg.timestamp)}
                        </span>
                      )}
                      <div
                        style={{
                          background: own ? "var(--gradient-purple)" : "var(--bg-card)",
                          border: own ? "none" : "1px solid var(--border)",
                          borderRadius: own ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
                          padding: "10px 16px",
                          fontSize: 14,
                          lineHeight: 1.5,
                          color: own ? "white" : "var(--text-primary)",
                          wordBreak: "break-word",
                        }}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input / Join Banner */}
        {!isMember ? (
          <div
            style={{
              padding: "16px 24px",
              background: "var(--warning-bg)",
              borderTop: "1px solid var(--accent-bronze)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
              gap: 16,
            }}
          >
            <div>
              <p style={{ fontWeight: 600, fontSize: 14, color: "var(--accent-walnut)", marginBottom: 2 }}>
                Join this community to participate
              </p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
                Members can view the message history and participate in real-time discussion.
              </p>
            </div>
            <button
              onClick={handleJoinCommunity}
              disabled={joining}
              className="btn-primary"
              style={{
                padding: "8px 20px",
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexShrink: 0,
                cursor: joining ? "not-allowed" : "pointer",
              }}
            >
              {joining ? (
                <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
              ) : (
                <Users size={14} />
              )}
              {joining ? "Joining..." : "Join Community"}
            </button>
          </div>
        ) : (
          <div
            className="glass"
            style={{
              padding: "14px 24px",
              borderTop: "1px solid var(--border)",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                background: "var(--bg-card)",
                border: "1px solid var(--border-strong)",
                borderRadius: 14,
                padding: "8px 8px 8px 16px",
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={`Message #${community?.name || "community"}...`}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--text-primary)",
                  fontSize: 14,
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="btn-primary"
                style={{ padding: "9px", borderRadius: 10, flexShrink: 0 }}
              >
                {sending ? (
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </AppShell>
  );
}
