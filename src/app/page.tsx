"use client";

import { useState, useRef, useCallback } from "react";
import Navbar from "@/components/ui/Navbar";
import BookCard from "@/components/BookCard";
import BookReader from "@/components/BookReader";
import AuthModal from "@/components/AuthModal";
import Typography from "@/components/ui/Typography";
import Button from "@/components/ui/Button";
import BookCover from "@/components/ui/BookCover";
import CommunityCard from "@/components/ui/CommunityCard";
import FeatureCard from "@/components/ui/FeatureCard";
import QuoteCard from "@/components/ui/QuoteCard";
import Footer from "@/components/ui/Footer";
import Grid from "@/components/ui/Grid";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import { BookItem } from "@/lib/bookUtils";
import {
  Search,
  Loader2,
  BookOpen,
  Sparkles,
  TrendingUp,
  Star,
  ChevronDown,
  Bot,
  Users,
  Sparkles as SparkleIcon,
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

const FEATURED_BOOKS = [
  {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    thumbnail: '',
  },
  {
    id: '2',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    thumbnail: '',
  },
  {
    id: '3',
    title: '1984',
    author: 'George Orwell',
    thumbnail: '',
  },
  {
    id: '4',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    thumbnail: '',
  },
];

const FEATURED_COMMUNITIES = [
  {
    id: '1',
    name: 'Classic Literature',
    description: 'Discuss timeless masterpieces from the literary canon.',
    memberCount: 12400,
  },
  {
    id: '2',
    name: 'Science Fiction Readers',
    description: 'Explore the boundaries of imagination and technology.',
    memberCount: 8900,
  },
  {
    id: '3',
    name: 'Poetry Circle',
    description: 'Share and discuss poetry from all eras and styles.',
    memberCount: 5600,
  },
];

const READING_FEATURES = [
  {
    icon: Bot,
    title: 'AI Reading Companion',
    description: 'Get intelligent explanations, historical context, and vocabulary assistance while you read.',
  },
  {
    icon: Users,
    title: 'Thoughtful Communities',
    description: 'Join discussions about passages, themes, and interpretations with fellow readers.',
  },
  {
    icon: SparkleIcon,
    title: 'Beautiful Reading Experience',
    description: 'Enjoy a distraction-free environment designed for deep, focused reading.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'Libarium has completely transformed how I read. The AI assistant helps me understand complex passages without breaking my flow.',
    author: 'Sarah Mitchell',
    role: 'Avid Reader',
  },
  {
    quote: 'The community discussions are thoughtful and intelligent. It feels like a literary salon rather than social media.',
    author: 'James Chen',
    role: 'Literature Professor',
  },
  {
    quote: 'Finally, a reading platform that respects the reader. No distractions, no algorithms—just beautiful reading.',
    author: 'Emma Rodriguez',
    role: 'Book Club Organizer',
  },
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
    <div className="page-enter">
      <Navbar />
      <div style={{ padding: "40px 40px 60px" }}>
        {/* Hero */}
        {!searched && (
          <div style={{ textAlign: "center", marginBottom: 56, paddingTop: 40 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "var(--warning-bg)",
                border: "1px solid var(--accent-bronze)",
                borderRadius: 99,
                padding: "6px 16px",
                marginBottom: 24,
                fontSize: 13,
                color: "var(--accent-walnut)",
                fontWeight: 500,
              }}
            >
              <Sparkles size={14} />
              AI-powered digital reading platform
            </div>
            <Typography variant="display" style={{ marginBottom: 20 }}>
              Discover your next{" "}
              <span className="gradient-text">great read</span>
            </Typography>
            <Typography variant="body-lg" style={{ maxWidth: 560, margin: "0 auto 40px" }}>
              Search millions of books, read previews, get AI summaries, and
              connect with fellow readers.
            </Typography>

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
                  <Typography
                    variant="h2"
                    className="gradient-text"
                    style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}
                  >
                    {value}
                  </Typography>
                  <Typography variant="caption" style={{ color: "var(--text-muted)" }}>
                    {label}
                  </Typography>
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

        {/* Featured Books */}
        {!searched && (
          <Section background="cream" spacing="normal">
            <Container>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Typography variant="h2" style={{ marginBottom: 8 }}>
                  Featured Books
                </Typography>
                <Typography variant="body" style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto' }}>
                  Discover timeless classics and contemporary favorites curated for thoughtful readers.
                </Typography>
              </div>
              <Grid cols={{ sm: 2, md: 3, lg: 4 }} gap={24}>
                {FEATURED_BOOKS.map((book) => (
                  <div key={book.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <BookCover
                      title={book.title}
                      author={book.author}
                      size="md"
                      onClick={() => {
                        setQuery(book.title);
                        search(book.title, source);
                      }}
                    />
                    <div style={{ textAlign: 'center' }}>
                      <Typography variant="body-sm" style={{ fontWeight: 600, marginBottom: 2 }}>
                        {book.title}
                      </Typography>
                      <Typography variant="caption" style={{ color: 'var(--text-muted)' }}>
                        {book.author}
                      </Typography>
                    </div>
                  </div>
                ))}
              </Grid>
              <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Button variant="outline" size="md">
                  Explore All Books
                </Button>
              </div>
            </Container>
          </Section>
        )}

        {/* Community Preview */}
        {!searched && (
          <Section spacing="normal">
            <Container>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Typography variant="h2" style={{ marginBottom: 8 }}>
                  Join Thoughtful Communities
                </Typography>
                <Typography variant="body" style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto' }}>
                  Connect with fellow readers around shared interests and meaningful discussions.
                </Typography>
              </div>
              <Grid cols={{ sm: 1, md: 2, lg: 3 }} gap={20}>
                {FEATURED_COMMUNITIES.map((community) => (
                  <CommunityCard
                    key={community.id}
                    name={community.name}
                    description={community.description}
                    memberCount={community.memberCount}
                  />
                ))}
              </Grid>
              <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Button variant="outline" size="md">
                  Explore All Communities
                </Button>
              </div>
            </Container>
          </Section>
        )}

        {/* Reading Journey */}
        {!searched && (
          <Section background="ivory" spacing="normal">
            <Container>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Typography variant="h2" style={{ marginBottom: 8 }}>
                  Your Reading Journey
                </Typography>
                <Typography variant="body" style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto' }}>
                  Experience reading like never before with AI assistance and meaningful connections.
                </Typography>
              </div>
              <Grid cols={{ sm: 1, md: 2, lg: 3 }} gap={20}>
                {READING_FEATURES.map((feature, index) => (
                  <FeatureCard
                    key={index}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                  />
                ))}
              </Grid>
            </Container>
          </Section>
        )}

        {/* Testimonials */}
        {!searched && (
          <Section spacing="normal">
            <Container>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Typography variant="h2" style={{ marginBottom: 8 }}>
                  What Readers Say
                </Typography>
                <Typography variant="body" style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto' }}>
                  Join thousands of readers who have discovered a new way to experience books.
                </Typography>
              </div>
              <Grid cols={{ sm: 1, md: 2, lg: 3 }} gap={20}>
                {TESTIMONIALS.map((testimonial, index) => (
                  <QuoteCard
                    key={index}
                    quote={testimonial.quote}
                    author={testimonial.author}
                    role={testimonial.role}
                  />
                ))}
              </Grid>
            </Container>
          </Section>
        )}

        {/* CTA Section */}
        {!searched && (
          <Section background="parchment" spacing="normal">
            <Container>
              <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto' }}>
                <Typography variant="h2" style={{ marginBottom: 12 }}>
                  Start Your Reading Journey Today
                </Typography>
                <Typography variant="body-lg" style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                  Join thousands of readers who have discovered a more thoughtful way to experience books.
                </Typography>
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Button variant="primary" size="lg">
                    Get Started Free
                  </Button>
                  <Button variant="outline" size="lg">
                    Learn More
                  </Button>
                </div>
              </div>
            </Container>
          </Section>
        )}

        {/* Footer */}
        {!searched && <Footer />}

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
    </div>
  );
}
