"use client";

import { useState, useRef, useCallback } from "react";
import AppShell from "@/components/AppShell";
import BookCard from "@/components/BookCard";
import BookReader from "@/components/BookReader";
import AuthModal from "@/components/AuthModal";
import { BookItem } from "@/lib/bookUtils";
import {
  Search,
  Loader2,
  BookOpen,
  Sparkles,
  TrendingUp,
  Star,
  ChevronDown,
} from "lucide-react";
import axios from "axios";

const POPULAR_SEARCHES = [
  "Harry Potter",
  "Dune",
  "The Great Gatsby",
  "1984",
  "Pride and Prejudice",
  "The Hobbit",
  "Sherlock Holmes",
  "Lord of the Rings",
];

const SOURCE_OPTIONS = [
  { value: "both", label: "All Sources" },
  { value: "google", label: "Google Books" },
  { value: "openlibrary", label: "Open Library" },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("both");
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useCallback(async (q: string, src: string) => {
    if (!q.trim() || q.trim().length < 2) return;
    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const { data } = await axios.get("/api/books/search", {
        params: { q: q.trim(), source: src },
      });
      setBooks(data.data.books || []);
    } catch {
      setError("Failed to search books. Please try again.");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query, source);
  };

  return (
    <AppShell>
      <div className="page-enter" style={{ padding: "40px 40px 60px" }}>
        {/* Hero */}
        {!searched && (
          <div style={{ textAlign: "center", marginBottom: 56, paddingTop: 40 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(124,58,237,0.12)",
                border: "1px solid rgba(124,58,237,0.25)",
                borderRadius: 99,
                padding: "6px 16px",
                marginBottom: 24,
                fontSize: 13,
                color: "var(--brand-purple-light)",
                fontWeight: 500,
              }}
            >
              <Sparkles size={14} />
              AI-powered digital reading platform
            </div>
            <h1
              className="font-serif"
              style={{
                fontSize: "clamp(36px, 5vw, 64px)",
                fontWeight: 700,
                lineHeight: 1.15,
                marginBottom: 20,
              }}
            >
              Discover your next{" "}
              <span className="gradient-text">great read</span>
            </h1>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: 18,
                maxWidth: 560,
                margin: "0 auto 40px",
                lineHeight: 1.6,
              }}
            >
              Search millions of books, read previews, get AI summaries, and
              connect with fellow readers.
            </p>

            {/* Stats */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 40,
                marginBottom: 48,
              }}
            >
              {[
                { label: "Books Available", value: "40M+" },
                { label: "AI Powered", value: "100%" },
                { label: "Public Domain", value: "60K+" },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p
                    className="gradient-text"
                    style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}
                  >
                    {value}
                  </p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search bar */}
        <div style={{ maxWidth: 700, margin: "0 auto", marginBottom: 40 }}>
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "flex",
                gap: 12,
                background: "var(--bg-card)",
                border: "1px solid var(--border-strong)",
                borderRadius: 16,
                padding: 8,
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >
              <div style={{ position: "relative", flex: 1 }}>
                <Search
                  size={18}
                  style={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                  }}
                />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by title, author, or topic..."
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "var(--text-primary)",
                    fontSize: 15,
                    padding: "12px 14px 12px 44px",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              {/* Source selector */}
              <div style={{ position: "relative" }}>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    color: "var(--text-secondary)",
                    padding: "0 32px 0 12px",
                    fontSize: 13,
                    cursor: "pointer",
                    height: "100%",
                    fontFamily: "inherit",
                    outline: "none",
                    appearance: "none",
                  }}
                >
                  {SOURCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} style={{ background: "var(--bg-surface)" }}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                    pointerEvents: "none",
                  }}
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !query.trim()}
                style={{ padding: "12px 24px", borderRadius: 10 }}
              >
                {loading ? (
                  <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                ) : (
                  <Search size={18} />
                )}
                Search
              </button>
            </div>
          </form>

          {/* Popular searches */}
          {!searched && (
            <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              <span style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center", marginRight: 4 }}>
                <TrendingUp size={12} style={{ display: "inline", marginRight: 4 }} />
                Popular:
              </span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setQuery(term);
                    search(term, source);
                  }}
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: 99,
                    padding: "4px 14px",
                    fontSize: 12,
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.borderColor = "rgba(124,58,237,0.4)";
                    (e.target as HTMLElement).style.color = "var(--brand-purple-light)";
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.borderColor = "var(--border)";
                    (e.target as HTMLElement).style.color = "var(--text-secondary)";
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              maxWidth: 700,
              margin: "0 auto 24px",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 10,
              padding: "12px 16px",
              color: "#f87171",
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 20,
              maxWidth: 1200,
              margin: "0 auto",
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: "hidden" }}>
                <div className="skeleton" style={{ height: 200 }} />
                <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="skeleton" style={{ height: 16 }} />
                  <div className="skeleton" style={{ height: 12, width: "70%" }} />
                  <div className="skeleton" style={{ height: 10, width: "50%" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && books.length > 0 && (
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 24,
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>
                <Star size={16} style={{ display: "inline", marginRight: 8, color: "var(--brand-amber)" }} />
                {books.length} Results for &ldquo;{query}&rdquo;
              </h2>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: 20,
              }}
            >
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onReadClick={setSelectedBook}
                  onAuthRequired={() => setAuthOpen(true)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && searched && books.length === 0 && !error && (
          <div
            style={{
              textAlign: "center",
              padding: "80px 20px",
              color: "var(--text-muted)",
            }}
          >
            <BookOpen size={56} style={{ marginBottom: 16, opacity: 0.4 }} />
            <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No books found</p>
            <p style={{ fontSize: 14 }}>Try a different search term or change the source filter.</p>
          </div>
        )}
      </div>

      {/* Book Reader */}
      <BookReader book={selectedBook} onClose={() => setSelectedBook(null)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </AppShell>
  );
}
