"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import AuthModal from "@/components/AuthModal";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/store";
import {
  Users,
  Plus,
  Search,
  Loader2,
  MessageSquare,
  Lock,
  ChevronRight,
  Hash,
  Crown,
} from "lucide-react";
import axios from "axios";
import Link from "next/link";

interface Community {
  _id: string;
  name: string;
  description: string;
  slug: string;
  members: string[];
  creator: { name: string; email: string } | string;
  createdAt: string;
}

export default function CommunityPage() {
  const { isAuthenticated, token, user } = useAuthStore();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", description: "" });
  const [creating, setCreating] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [createError, setCreateError] = useState("");

  const fetchCommunities = async (q = "") => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/community", {
        params: q ? { search: q } : {},
      });
      setCommunities(data.data.communities || []);
    } catch (err) {
      console.error("Fetch communities error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCommunities(search);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCreating(true);
    setCreateError("");
    try {
      const { data } = await axios.post(
        "/api/community",
        { name: createForm.name, description: createForm.description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setCommunities((prev) => [data.data.community, ...prev]);
        useAuthStore.getState().updateJoinedCommunities([
          ...(user?.joinedCommunities || []),
          data.data.community._id,
        ]);
        setCreateOpen(false);
        setCreateForm({ name: "", description: "" });
      }
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || "Failed to create community"
        : "Failed to create community";
      setCreateError(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (communityId: string) => {
    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }
    setJoiningId(communityId);
    try {
      await axios.post(
        `/api/community/${communityId}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      useAuthStore.getState().updateJoinedCommunities([
        ...(user?.joinedCommunities || []),
        communityId,
      ]);
      fetchCommunities(search);
    } catch (err) {
      console.error("Join error:", err);
    } finally {
      setJoiningId(null);
    }
  };

  const handleLeave = async (communityId: string) => {
    if (!token) return;
    setJoiningId(communityId);
    try {
      await axios.delete(`/api/community/${communityId}/join`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      useAuthStore.getState().updateJoinedCommunities(
        (user?.joinedCommunities || []).filter((id) => id !== communityId)
      );
      fetchCommunities(search);
    } catch (err) {
      console.error("Leave error:", err);
    } finally {
      setJoiningId(null);
    }
  };

  const isJoined = (c: Community) =>
    user?.joinedCommunities?.includes(c._id) ?? false;

  return (
    <AppShell>
      <div className="page-enter" style={{ padding: "40px 40px 60px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 36,
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                background: "var(--gradient-purple)",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Users size={24} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800 }}>Communities</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                Join reading groups and discuss books
              </p>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={() => {
              if (!isAuthenticated) setAuthOpen(true);
              else setCreateOpen(true);
            }}
          >
            <Plus size={16} />
            Create Community
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} style={{ marginBottom: 32 }}>
          <div
            style={{
              display: "flex",
              gap: 10,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "6px 6px 6px 16px",
              maxWidth: 500,
            }}
          >
            <Search size={16} style={{ color: "var(--text-muted)", alignSelf: "center" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search communities..."
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: 14,
                color: "var(--text-primary)",
                fontFamily: "inherit",
              }}
            />
            <button type="submit" className="btn-primary" style={{ padding: "8px 16px", fontSize: 13 }}>
              Search
            </button>
          </div>
        </form>

        {/* Loading */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
            <Loader2 size={32} color="var(--brand-purple)" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}

        {/* Grid */}
        {!loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: 20,
            }}
          >
            {communities.map((c) => {
              const joined = isJoined(c);
              const isProcessing = joiningId === c._id;
              const creatorName = typeof c.creator === "object" ? c.creator.name : "Unknown";

              return (
                <div
                  key={c._id}
                  className="card"
                  style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
                >
                  {/* Community icon & name */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        background:
                          "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(37,99,235,0.3))",
                        border: "1px solid rgba(124,58,237,0.3)",
                        borderRadius: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 22,
                        flexShrink: 0,
                      }}
                    >
                      <Hash size={22} color="var(--brand-purple-light)" />
                    </div>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <h3
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          marginBottom: 4,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {c.name}
                      </h3>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)" }}>
                        <Crown size={11} />
                        <span>{creatorName}</span>
                      </div>
                    </div>
                    {joined && (
                      <span
                        style={{
                          fontSize: 10,
                          background: "rgba(34,197,94,0.12)",
                          color: "#86efac",
                          border: "1px solid rgba(34,197,94,0.25)",
                          borderRadius: 99,
                          padding: "3px 9px",
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        Joined
                      </span>
                    )}
                  </div>

                  {c.description && (
                    <p
                      style={{
                        color: "var(--text-secondary)",
                        fontSize: 13,
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {c.description}
                    </p>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-muted)" }}>
                    <Users size={12} />
                    <span>{c.members.length} member{c.members.length !== 1 ? "s" : ""}</span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                    {joined ? (
                      <>
                        <Link
                          href={`/community/${c._id}`}
                          style={{
                            flex: 1,
                            textDecoration: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            padding: "10px",
                            background: "var(--gradient-purple)",
                            borderRadius: 10,
                            fontSize: 13,
                            fontWeight: 600,
                            color: "white",
                          }}
                        >
                          <MessageSquare size={14} />
                          Open Chat
                          <ChevronRight size={14} />
                        </Link>
                        <button
                          className="btn-ghost"
                          onClick={() => handleLeave(c._id)}
                          disabled={isProcessing}
                          style={{ padding: "10px 14px", fontSize: 12 }}
                        >
                          {isProcessing ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : "Leave"}
                        </button>
                      </>
                    ) : (
                      <button
                        className="btn-primary"
                        onClick={() => handleJoin(c._id)}
                        disabled={isProcessing}
                        style={{ flex: 1, justifyContent: "center", padding: "10px" }}
                      >
                        {isProcessing ? (
                          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                        ) : (
                          <Plus size={14} />
                        )}
                        Join Community
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {communities.length === 0 && (
              <div
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "80px 20px",
                  color: "var(--text-muted)",
                }}
              >
                <Users size={56} style={{ marginBottom: 16, opacity: 0.3 }} />
                <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: "var(--text-secondary)" }}>
                  No communities yet
                </p>
                <p style={{ fontSize: 14, marginBottom: 24 }}>
                  Be the first to create one!
                </p>
                <button
                  className="btn-primary"
                  onClick={() => {
                    if (!isAuthenticated) setAuthOpen(true);
                    else setCreateOpen(true);
                  }}
                >
                  <Plus size={16} />
                  Create Community
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Community Modal */}
      <Modal isOpen={createOpen} onClose={() => { setCreateOpen(false); setCreateError(""); }} title="Create Community" maxWidth="440px">
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>
              Community Name *
            </label>
            <input
              className="input"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              placeholder="e.g. Science Fiction Lovers"
              required
              maxLength={80}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>
              Description
            </label>
            <textarea
              className="input"
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              placeholder="What is this community about?"
              rows={3}
              maxLength={500}
              style={{ resize: "vertical" }}
            />
          </div>

          {createError && (
            <div
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#f87171",
                fontSize: 13,
              }}
            >
              {createError}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={creating || !createForm.name.trim()}
            style={{ justifyContent: "center", padding: "12px" }}
          >
            {creating && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
            Create Community
          </button>
        </form>
      </Modal>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </AppShell>
  );
}
