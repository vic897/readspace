"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import BookCard from "@/components/BookCard";
import BookReader from "@/components/BookReader";
import AuthModal from "@/components/AuthModal";
import { useAuthStore, useBookStore } from "@/store";
import { BookItem } from "@/lib/bookUtils";
import { Library, BookOpen, Loader2, Lock, Trash2 } from "lucide-react";
import axios from "axios";

export default function LibraryPage() {
  const { isAuthenticated, token, user } = useAuthStore();
  const { savedBooks, setSavedBooks, removeBook } = useBookStore();
  const [loading, setLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  // Fetch saved books from server on mount
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const fetchSaved = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get("/api/books/save", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (data.success) {
          const mapped: BookItem[] = data.data.books.map(
            (b: {
              externalId: string;
              source: "google" | "openlibrary";
              title: string;
              authors: string[];
              thumbnail: string;
              description: string;
              publishedDate: string;
              pageCount: number;
              categories: string[];
              previewLink: string;
            }) => ({
              id: b.externalId,
              source: b.source,
              title: b.title,
              authors: b.authors,
              thumbnail: b.thumbnail,
              description: b.description,
              publishedDate: b.publishedDate,
              pageCount: b.pageCount,
              categories: b.categories,
              previewLink: b.previewLink,
            })
          );
          setSavedBooks(mapped);
        }
      } catch (err) {
        console.error("Fetch saved books error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [isAuthenticated, token, setSavedBooks]);

  const handleRemove = async (bookId: string) => {
    if (!token) return;
    try {
      await axios.delete("/api/books/save", {
        data: { bookId },
        headers: { Authorization: `Bearer ${token}` },
      });
      removeBook(bookId);
      useAuthStore.getState().updateSavedBooks(
        (user?.savedBooks ?? []).filter((id) => id !== bookId)
      );
    } catch (err) {
      console.error("Remove book error:", err);
    }
  };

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
              width: 80,
              height: 80,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 8,
            }}
          >
            <Lock size={36} color="var(--text-muted)" />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700 }}>Your Library</h1>
          <p style={{ color: "var(--text-secondary)", maxWidth: 400, lineHeight: 1.6 }}>
            Sign in to access your personal library, track saved books, and pick up reading where you left off.
          </p>
          <button className="btn-primary" onClick={() => setAuthOpen(true)} style={{ padding: "12px 28px", fontSize: 15 }}>
            <BookOpen size={18} />
            Sign In to Access Library
          </button>
          <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="page-enter" style={{ padding: "40px 40px 60px" }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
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
              <Library size={24} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800 }}>My Library</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                {savedBooks.length} book{savedBooks.length !== 1 ? "s" : ""} saved
              </p>
            </div>
          </div>

          {/* Stats bar */}
          <div
            style={{
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            {[
              { label: "Saved Books", value: savedBooks.length },
              { label: "Google Books", value: savedBooks.filter((b) => b.source === "google").length },
              { label: "Open Library", value: savedBooks.filter((b) => b.source === "openlibrary").length },
              { label: "Total Pages", value: savedBooks.reduce((s, b) => s + (b.pageCount || 0), 0).toLocaleString() },
            ].map(({ label, value }) => (
              <div
                key={label}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  padding: "14px 20px",
                  minWidth: 120,
                }}
              >
                <p className="gradient-text" style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
                  {value}
                </p>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
            <Loader2 size={32} color="var(--brand-purple)" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}

        {/* Books grid */}
        {!loading && savedBooks.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            {savedBooks.map((book) => (
              <div key={book.id} style={{ position: "relative" }}>
                <BookCard
                  book={book}
                  onReadClick={setSelectedBook}
                />
                <button
                  onClick={() => handleRemove(book.id)}
                  title="Remove from library"
                  style={{
                    position: "absolute",
                    top: 210,
                    right: 12,
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.25)",
                    borderRadius: 8,
                    padding: "6px 10px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    color: "#f87171",
                    zIndex: 10,
                  }}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && savedBooks.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "100px 20px",
              color: "var(--text-muted)",
            }}
          >
            <BookOpen size={64} style={{ marginBottom: 20, opacity: 0.3 }} />
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10, color: "var(--text-secondary)" }}>
              Your library is empty
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.6, maxWidth: 380, margin: "0 auto 24px" }}>
              Start discovering books and save them to your library. Your collection will appear here.
            </p>
            <a href="/" className="btn-primary" style={{ display: "inline-flex", textDecoration: "none" }}>
              <BookOpen size={16} />
              Discover Books
            </a>
          </div>
        )}
      </div>

      <BookReader book={selectedBook} onClose={() => setSelectedBook(null)} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </AppShell>
  );
}
