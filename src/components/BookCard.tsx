"use client";

import Image from "next/image";
import { BookItem } from "@/lib/bookUtils";
import { BookOpen, Heart, HeartOff, Star, Users } from "lucide-react";
import { useAuthStore, useBookStore } from "@/store";
import axios from "axios";
import { useState } from "react";

interface BookCardProps {
  book: BookItem;
  onReadClick?: (book: BookItem) => void;
  onAuthRequired?: () => void;
  compact?: boolean;
}

export default function BookCard({
  book,
  onReadClick,
  onAuthRequired,
  compact = false,
}: BookCardProps) {
  const { user, token, isAuthenticated } = useAuthStore();
  const { addBook, removeBook } = useBookStore();
  const [saving, setSaving] = useState(false);

  const isSaved = user?.savedBooks?.includes(book.id) ?? false;

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onAuthRequired?.();
      return;
    }
    setSaving(true);
    try {
      if (isSaved) {
        await axios.delete("/api/books/save", {
          data: { bookId: book.id },
          headers: { Authorization: `Bearer ${token}` },
        });
        removeBook(book.id);
        useAuthStore.getState().updateSavedBooks(
          (user?.savedBooks ?? []).filter((id) => id !== book.id)
        );
      } else {
        await axios.post("/api/books/save", book, {
          headers: { Authorization: `Bearer ${token}` },
        });
        addBook(book);
        useAuthStore.getState().updateSavedBooks([
          ...(user?.savedBooks ?? []),
          book.id,
        ]);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const coverSrc =
    book.thumbnail ||
    `https://via.placeholder.com/128x192/1a1a2e/7c3aed?text=${encodeURIComponent(book.title.substring(0, 1))}`;

  if (compact) {
    return (
      <div
        className="card"
        style={{
          display: "flex",
          gap: "14px",
          padding: "14px",
          cursor: onReadClick ? "pointer" : "default",
        }}
        onClick={() => onReadClick?.(book)}
      >
        <div
          style={{
            width: 60,
            height: 88,
            borderRadius: "8px",
            overflow: "hidden",
            flexShrink: 0,
            background: "var(--bg-input)",
            position: "relative",
          }}
        >
          {book.thumbnail ? (
            <Image src={book.thumbnail} alt={book.title} fill style={{ objectFit: "cover" }} unoptimized />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--gradient-purple)" }}>
              <BookOpen size={20} color="white" />
            </div>
          )}
        </div>
        <div style={{ flex: 1, overflow: "hidden" }}>
          <p style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {book.title}
          </p>
          <p style={{ color: "var(--text-secondary)", fontSize: "12px", marginBottom: "6px" }}>
            {book.authors.slice(0, 2).join(", ")}
          </p>
          {book.publishedDate && (
            <span style={{ fontSize: "11px", color: "var(--text-muted)", background: "var(--bg-input)", borderRadius: "4px", padding: "2px 6px" }}>
              {book.publishedDate.substring(0, 4)}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{
        padding: "0",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        position: "relative",
      }}
    >
      {/* Cover */}
      <div
        style={{
          height: 200,
          background: "var(--bg-input)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt={book.title}
            fill
            style={{ objectFit: "cover" }}
            unoptimized
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--gradient-purple)",
              gap: 8,
            }}
          >
            <BookOpen size={40} color="rgba(255,255,255,0.8)" />
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px" }}>No Cover</span>
          </div>
        )}

        {/* Source badge */}
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            background: book.source === "google" ? "rgba(37,99,235,0.85)" : "rgba(124,58,237,0.85)",
            backdropFilter: "blur(8px)",
            borderRadius: "6px",
            padding: "3px 8px",
            fontSize: "10px",
            fontWeight: 700,
            color: "white",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {book.source === "google" ? "Google" : "Open Library"}
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "8px",
            padding: "6px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isSaved ? "#f59e0b" : "white",
            transition: "all 0.2s",
          }}
          title={isSaved ? "Remove from library" : "Save to library"}
        >
          {isSaved ? <HeartOff size={16} /> : <Heart size={16} />}
        </button>
      </div>

      {/* Info */}
      <div
        style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", gap: 8 }}
        onClick={() => onReadClick?.(book)}
      >
        <h3
          style={{
            fontSize: "15px",
            fontWeight: 700,
            lineHeight: 1.3,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {book.title}
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
          {book.authors.slice(0, 2).join(", ")}
        </p>

        {book.description && (
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "12px",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {book.description}
          </p>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
          {book.pageCount > 0 && (
            <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
              <BookOpen size={11} /> {book.pageCount} pages
            </span>
          )}
          {book.categories[0] && (
            <span
              style={{
                fontSize: "11px",
                background: "rgba(124,58,237,0.15)",
                color: "var(--brand-purple-light)",
                padding: "2px 8px",
                borderRadius: "99px",
                border: "1px solid rgba(124,58,237,0.2)",
              }}
            >
              {book.categories[0]}
            </span>
          )}
        </div>

        <button
          className="btn-primary"
          onClick={(e) => { e.stopPropagation(); onReadClick?.(book); }}
          style={{ width: "100%", justifyContent: "center", padding: "9px", fontSize: "13px", marginTop: 8 }}
        >
          <BookOpen size={14} />
          Read / Preview
        </button>
      </div>
    </div>
  );
}
