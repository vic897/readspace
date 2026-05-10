"use client";

import { BookItem } from "@/lib/bookUtils";
import Modal from "./Modal";
import Image from "next/image";
import {
  BookOpen,
  ExternalLink,
  Calendar,
  FileText,
  Tag,
  X,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import axios from "axios";

interface BookReaderProps {
  book: BookItem | null;
  onClose: () => void;
}

export default function BookReader({ book, onClose }: BookReaderProps) {
  const [tab, setTab] = useState<"preview" | "fulltext">("preview");
  const [fullText, setFullText] = useState("");
  const [loadingText, setLoadingText] = useState(false);
  const [gutenbergFound, setGutenbergFound] = useState<number | null>(null);

  useEffect(() => {
    if (!book) return;
    setTab("preview");
    setFullText("");
    setGutenbergFound(null);
    // Try to find on Gutenberg
    searchGutenberg(book.title, book.authors[0]);
  }, [book]);

  const searchGutenberg = async (title: string, author?: string) => {
    try {
      const query = `${title} ${author || ""}`.trim();
      const res = await fetch(
        `https://gutendex.com/books/?search=${encodeURIComponent(query)}&mime_type=text%2Fplain`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.results?.length > 0) {
        setGutenbergFound(data.results[0].id);
      }
    } catch {
      // Gutenberg unavailable
    }
  };

  const fetchFullText = async (gutId: number) => {
    setLoadingText(true);
    try {
      const textUrl = `https://www.gutenberg.org/files/${gutId}/${gutId}-0.txt`;
      const res = await fetch(textUrl);
      if (!res.ok) {
        // Try alternative URL
        const altUrl = `https://www.gutenberg.org/cache/epub/${gutId}/pg${gutId}.txt`;
        const altRes = await fetch(altUrl);
        if (altRes.ok) {
          const text = await altRes.text();
          setFullText(text.substring(0, 15000)); // First ~15k chars
        } else {
          setFullText("Full text not directly available. Please visit Project Gutenberg.");
        }
        return;
      }
      const text = await res.text();
      setFullText(text.substring(0, 15000));
    } catch {
      setFullText("Unable to fetch full text. Please try the Gutenberg link directly.");
    } finally {
      setLoadingText(false);
    }
  };

  if (!book) return null;

  // Google Books embed ID
  const googleId = book.source === "google" ? book.id.replace("google_", "") : null;
  const embedUrl = googleId
    ? `https://books.google.com/books?id=${googleId}&lpg=PP1&pg=PP1&output=embed`
    : null;

  return (
    <Modal isOpen={!!book} onClose={onClose} maxWidth="900px">
      {/* Header */}
      <div style={{ display: "flex", gap: 20, marginBottom: 24 }}>
        <div
          style={{
            width: 100,
            height: 150,
            borderRadius: 10,
            overflow: "hidden",
            flexShrink: 0,
            background: "var(--bg-input)",
            position: "relative",
          }}
        >
          {book.thumbnail ? (
            <Image src={book.thumbnail} alt={book.title} fill style={{ objectFit: "cover" }} unoptimized />
          ) : (
            <div style={{ width: "100%", height: "100%", background: "var(--gradient-purple)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={32} color="white" />
            </div>
          )}
        </div>
        <div style={{ flex: 1, overflow: "hidden" }}>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.3,
              marginBottom: 8,
              fontFamily: "'Playfair Display', Georgia, serif",
            }}
          >
            {book.title}
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: 12 }}>
            {book.authors.join(", ")}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {book.publishedDate && (
              <span style={{ fontSize: "12px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 5 }}>
                <Calendar size={12} /> {book.publishedDate.substring(0, 4)}
              </span>
            )}
            {book.pageCount > 0 && (
              <span style={{ fontSize: "12px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 5 }}>
                <FileText size={12} /> {book.pageCount} pages
              </span>
            )}
            {book.categories.map((cat) => (
              <span
                key={cat}
                style={{
                  fontSize: "11px",
                  background: "rgba(124,58,237,0.15)",
                  color: "var(--brand-purple-light)",
                  padding: "2px 8px",
                  borderRadius: 99,
                  border: "1px solid rgba(124,58,237,0.2)",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Tag size={10} /> {cat}
              </span>
            ))}
          </div>
          {book.description && (
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: 12, lineHeight: 1.6 }}>
              {book.description.substring(0, 200)}{book.description.length > 200 ? "..." : ""}
            </p>
          )}
          {gutenbergFound && (
            <div
              style={{
                marginTop: 12,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(16,185,129,0.12)",
                border: "1px solid rgba(16,185,129,0.3)",
                borderRadius: 8,
                padding: "5px 12px",
                fontSize: 12,
                color: "#6ee7b7",
              }}
            >
              📖 Public domain — full text available via Project Gutenberg
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {[
          { id: "preview", label: "Preview" },
          ...(gutenbergFound ? [{ id: "fulltext", label: "Full Text (Gutenberg)" }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id as "preview" | "fulltext");
              if (t.id === "fulltext" && gutenbergFound && !fullText) {
                fetchFullText(gutenbergFound);
              }
            }}
            style={{
              padding: "10px 18px",
              border: "none",
              background: "transparent",
              color: tab === t.id ? "var(--brand-purple-light)" : "var(--text-secondary)",
              fontWeight: tab === t.id ? 600 : 400,
              fontSize: 14,
              cursor: "pointer",
              borderBottom: tab === t.id ? "2px solid var(--brand-purple)" : "2px solid transparent",
              transition: "all 0.2s",
              marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
        {book.previewLink && (
          <a
            href={book.previewLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: "auto",
              padding: "8px 14px",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "var(--text-secondary)",
              textDecoration: "none",
              borderRadius: 8,
              background: "var(--bg-input)",
              border: "1px solid var(--border)",
              transition: "all 0.2s",
            }}
          >
            <ExternalLink size={13} /> Open External
          </a>
        )}
      </div>

      {/* Content */}
      {tab === "preview" && (
        <div>
          {embedUrl ? (
            <iframe
              src={embedUrl}
              style={{ width: "100%", height: "480px", border: "none", borderRadius: 12, background: "var(--bg-input)" }}
              title={`${book.title} preview`}
              allowFullScreen
            />
          ) : (
            <div
              style={{
                height: 300,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                background: "var(--bg-input)",
                borderRadius: 12,
              }}
            >
              <BookOpen size={48} color="var(--text-muted)" />
              <p style={{ color: "var(--text-secondary)" }}>Preview not available for this source.</p>
              {book.previewLink && (
                <a href={book.previewLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <ExternalLink size={14} /> View on {book.source === "openlibrary" ? "Open Library" : "Google Books"}
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "fulltext" && (
        <div>
          {loadingText ? (
            <div style={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Loader2 size={32} color="var(--brand-purple)" style={{ animation: "spin 1s linear infinite" }} />
            </div>
          ) : (
            <div
              style={{
                height: 480,
                overflowY: "auto",
                background: "var(--bg-input)",
                borderRadius: 12,
                padding: 24,
                lineHeight: 1.8,
                fontSize: 14,
                color: "var(--text-secondary)",
                whiteSpace: "pre-wrap",
                fontFamily: "'Georgia', serif",
              }}
            >
              {fullText || "Loading..."}
              {fullText && fullText.length >= 14999 && (
                <div style={{ marginTop: 24, textAlign: "center" }}>
                  <a
                    href={`https://www.gutenberg.org/ebooks/${gutenbergFound}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ display: "inline-flex" }}
                  >
                    <ExternalLink size={14} /> Read full book on Gutenberg
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
