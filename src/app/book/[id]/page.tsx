"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import BookReader from "@/components/BookReader";
import AuthModal from "@/components/AuthModal";
import Typography from "@/components/ui/Typography";
import Button from "@/components/ui/Button";
import BookCover from "@/components/ui/BookCover";
import MetadataItem from "@/components/ui/MetadataItem";
import Footer from "@/components/ui/Footer";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import { BookItem } from "@/lib/bookUtils";
import { useAuthStore, useBookStore } from "@/store";
import { Heart, HeartOff, BookOpen, Calendar, FileText, Tag, ExternalLink } from "lucide-react";
import axios from "axios";

export default function BookDetailsPage() {
  const params = useParams();
  const bookId = params.id as string;
  
  const [book, setBook] = useState<BookItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const { user, token, isAuthenticated } = useAuthStore();
  const { addBook, removeBook } = useBookStore();
  
  const isSaved = user?.savedBooks?.includes(bookId) ?? false;

  useEffect(() => {
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/books/${bookId}`);
      setBook(response.data);
    } catch (err) {
      console.error("Error fetching book:", err);
      setError("Failed to load book details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }
    
    if (!book) return;
    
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

  const handleRead = () => {
    if (book) {
      setSelectedBook(book);
    }
  };

  if (loading) {
    return (
      <div className="page-enter">
        <Navbar />
        <Section spacing="normal">
          <Container>
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
              <Typography variant="body">Loading book details...</Typography>
            </div>
          </Container>
        </Section>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="page-enter">
        <Navbar />
        <Section spacing="normal">
          <Container>
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
              <Typography variant="h3" style={{ marginBottom: 16 }}>
                {error || "Book not found"}
              </Typography>
              <Typography variant="body" style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                {error ? "Please try again later." : "The book you're looking for doesn't exist."}
              </Typography>
              <Button variant="outline" size="md" onClick={() => window.history.back()}>
                Go Back
              </Button>
            </div>
          </Container>
        </Section>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <Navbar />
      
      {/* Book Hero */}
      <Section background="ivory" spacing="normal">
        <Container>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48, alignItems: 'start' }}>
            {/* Book Cover */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <BookCover
                imageUrl={book.thumbnail}
                title={book.title}
                author={book.authors[0]}
                size="xl"
              />
            </div>

            {/* Book Information */}
            <div>
              <Typography variant="display" style={{ marginBottom: 12 }}>
                {book.title}
              </Typography>
              <Typography variant="h3" style={{ marginBottom: 24, color: 'var(--text-secondary)' }}>
                {book.authors.join(", ")}
              </Typography>

              {/* Metadata */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                {book.publishedDate && (
                  <MetadataItem
                    label="Published"
                    value={book.publishedDate.substring(0, 4)}
                    icon={Calendar}
                  />
                )}
                {book.pageCount > 0 && (
                  <MetadataItem
                    label="Pages"
                    value={book.pageCount.toString()}
                    icon={FileText}
                  />
                )}
                {book.categories.length > 0 && (
                  <MetadataItem
                    label="Genre"
                    value={book.categories[0]}
                    icon={Tag}
                  />
                )}
              </div>

              {/* Description */}
              {book.description && (
                <div style={{ marginBottom: 32 }}>
                  <Typography variant="body" style={{ lineHeight: 1.8, color: 'var(--text-secondary)' }}>
                    {book.description}
                  </Typography>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <Button variant="primary" size="lg" onClick={handleRead}>
                  <BookOpen size={18} style={{ marginRight: 8 }} />
                  Read
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    "..."
                  ) : isSaved ? (
                    <>
                      <HeartOff size={18} style={{ marginRight: 8 }} />
                      Remove
                    </>
                  ) : (
                    <>
                      <Heart size={18} style={{ marginRight: 8 }} />
                      Save
                    </>
                  )}
                </Button>
                {book.previewLink && (
                  <a
                    href={book.previewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
                  >
                    <Button variant="ghost" size="lg">
                      <ExternalLink size={18} style={{ marginRight: 8 }} />
                      Preview
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Editorial Information */}
      <Section spacing="normal">
        <Container>
          <div style={{ maxWidth: 800 }}>
            <Typography variant="h3" style={{ marginBottom: 16 }}>
              About This Book
            </Typography>
            {book.description && (
              <Typography variant="body" style={{ lineHeight: 1.8, color: 'var(--text-secondary)' }}>
                {book.description}
              </Typography>
            )}
          </div>
        </Container>
      </Section>

      {/* Reading Options */}
      <Section background="cream" spacing="normal">
        <Container>
          <Typography variant="h3" style={{ marginBottom: 24 }}>
            Reading Options
          </Typography>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20 }}>
            <Button
              variant="primary"
              size="lg"
              onClick={handleRead}
              style={{ height: 'auto', padding: 24, flexDirection: 'column', alignItems: 'center', gap: 8 }}
            >
              <BookOpen size={24} />
              <span>Read Preview</span>
            </Button>
            {book.previewLink && (
              <a
                href={book.previewLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Button
                  variant="outline"
                  size="lg"
                  style={{ height: 'auto', padding: 24, flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' }}
                >
                  <ExternalLink size={24} />
                  <span>Open External</span>
                </Button>
              </a>
            )}
          </div>
        </Container>
      </Section>

      {/* Book Reader */}
      <BookReader book={selectedBook} onClose={() => setSelectedBook(null)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <Footer />
    </div>
  );
}
