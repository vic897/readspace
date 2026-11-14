"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { BookItem } from "@/lib/bookUtils";
import { BookOpen, X, Maximize2, Minimize2, Settings, ChevronLeft, ChevronRight } from "lucide-react";
import axios from "axios";

export default function ReaderPage() {
  const params = useParams();
  const bookId = params.id as string;
  
  const [book, setBook] = useState<BookItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [fullText, setFullText] = useState("");
  const [loadingText, setLoadingText] = useState(false);
  const [gutenbergFound, setGutenbergFound] = useState<number | null>(null);
  const [hasGooglePreview, setHasGooglePreview] = useState(false);

  useEffect(() => {
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/books/${bookId}`);
      setBook(response.data);
      
      // Check for Gutenberg availability
      if (response.data.source === "openlibrary") {
        searchGutenberg(response.data.title, response.data.authors[0]);
      }
      
      // Check for Google Books preview
      if (response.data.source === "google") {
        setHasGooglePreview(!!response.data.previewLink);
      }
    } catch (err: any) {
      console.error("Error fetching book:", err);
      if (err.response?.status === 404) {
        setError("Book not found. The ID may be invalid.");
      } else if (err.response?.status === 400) {
        setError("Invalid book ID format. Use 'google_<id>' or 'ol_<id>'.");
      } else {
        setError("Failed to load book. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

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
        fetchFullText(data.results[0].id);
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
          setFullText(text);
        } else {
          setFullText("Full text not directly available. Please visit Project Gutenberg.");
        }
        return;
      }
      const text = await res.text();
      setFullText(text);
    } catch {
      setFullText("Unable to fetch full text. Please try the Gutenberg link directly.");
    } finally {
      setLoadingText(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-ivory)' }}>
        <div style={{ textAlign: 'center' }}>
          <BookOpen size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading reader...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-ivory)' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            {error || "Book not found"}
          </p>
          <button
            onClick={() => window.history.back()}
            style={{
              padding: '12px 24px',
              background: 'var(--accent-walnut)',
              color: 'var(--bg-ivory)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const googleId = book.source === "google" ? book.id.replace("google_", "") : null;
  const embedUrl = googleId
    ? `https://books.google.com/books?id=${googleId}&lpg=PP1&pg=PP1&output=embed`
    : undefined;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-ivory)', display: 'flex', flexDirection: 'column' }}>
      {/* Reader Header */}
      <div
        style={{
          background: 'var(--bg-parchment)',
          borderBottom: '1px solid var(--border)',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => window.history.back()}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: 8,
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <X size={20} />
          </button>
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
              {book.title}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {book.authors.join(", ")}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => setFocusMode(!focusMode)}
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {focusMode ? "Exit Focus" : "Focus Mode"}
          </button>
          <button
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: 8,
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Reading Layout */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar - Session Context */}
        {!focusMode && (
          <div
            style={{
              width: 240,
              background: 'var(--bg-parchment)',
              borderRight: '1px solid var(--border)',
              padding: 24,
              overflowY: 'auto',
            }}
          >
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>
              Reading Session
            </h3>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              <p style={{ marginBottom: 12 }}>
                <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Source:</span> {book.source === "google" ? "Google Books" : "Open Library"}
              </p>
              {book.publishedDate && (
                <p style={{ marginBottom: 12 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Published:</span> {book.publishedDate.substring(0, 4)}
                </p>
              )}
              {gutenbergFound && (
                <p style={{ marginBottom: 12 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Format:</span> Public Domain
                </p>
              )}
            </div>
          </div>
        )}

        {/* Center - Reading Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '40px' }}>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            {gutenbergFound ? (
              <>
                <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 32, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, lineHeight: 1.2 }}>
                  {book.title}
                </h1>
                <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 32, fontStyle: 'italic' }}>
                  {book.authors.join(", ")}
                </p>
                {loadingText ? (
                  <div style={{ textAlign: 'center', padding: 60 }}>
                    <BookOpen size={32} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
                    <p style={{ color: 'var(--text-secondary)' }}>Loading text...</p>
                  </div>
                ) : (
                  <div
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: 18,
                      lineHeight: 1.8,
                      color: 'var(--text-primary)',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {fullText}
                  </div>
                )}
              </>
            ) : hasGooglePreview ? (
              <div style={{ height: 'calc(100vh - 200px)' }}>
                <iframe
                  src={embedUrl}
                  style={{ width: '100%', height: '100%', border: 'none', borderRadius: 'var(--radius-lg)' }}
                  title={`${book.title} preview`}
                  allowFullScreen
                />
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 60 }}>
                <BookOpen size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
                <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 20, marginBottom: 8 }}>
                  Reading not available
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                  This book doesn't have full text available for reading.
                </p>
                {book.previewLink && (
                  <a
                    href={book.previewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '12px 24px',
                      background: 'var(--accent-walnut)',
                      color: 'var(--bg-ivory)',
                      textDecoration: 'none',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 600,
                    }}
                  >
                    Open External Preview
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Companion */}
        {!focusMode && (
          <div
            style={{
              width: 280,
              background: 'var(--bg-parchment)',
              borderLeft: '1px solid var(--border)',
              padding: 24,
              overflowY: 'auto',
            }}
          >
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>
              Reading Companion
            </h3>
            
            {/* AI Assistant - UI Only */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <BookOpen size={16} style={{ color: 'var(--accent-walnut)' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>AI Assistant</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Ask questions about the text, get explanations, and explore context.
              </p>
              <button
                disabled
                style={{
                  width: '100%',
                  marginTop: 12,
                  padding: '8px 12px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-muted)',
                  fontSize: 12,
                  cursor: 'not-allowed',
                }}
              >
                Coming Soon
              </button>
            </div>

            {/* Notes - UI Only */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                Notes & Highlights
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Save passages and add personal notes.
              </p>
              <button
                disabled
                style={{
                  width: '100%',
                  marginTop: 12,
                  padding: '8px 12px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-muted)',
                  fontSize: 12,
                  cursor: 'not-allowed',
                }}
              >
                Coming Soon
              </button>
            </div>

            {/* Ambient Player - UI Only */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: 16,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                Ambient Sounds
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Calm background sounds for focused reading.
              </p>
              <button
                disabled
                style={{
                  width: '100%',
                  marginTop: 12,
                  padding: '8px 12px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-muted)',
                  fontSize: 12,
                  cursor: 'not-allowed',
                }}
              >
                Coming Soon
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div
        style={{
          background: 'var(--bg-parchment)',
          borderTop: '1px solid var(--border)',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            disabled
            style={{
              padding: '8px 16px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)',
              fontSize: 13,
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <button
            disabled
            style={{
              padding: '8px 16px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)',
              fontSize: 13,
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Chapter navigation coming soon
        </div>
      </div>
    </div>
  );
}
