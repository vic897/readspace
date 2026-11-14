"use client";

import { useState, useRef, useCallback } from "react";
import Navbar from "@/components/ui/Navbar";
import BookCard from "@/components/BookCard";
import BookReader from "@/components/BookReader";
import AuthModal from "@/components/AuthModal";
import Typography from "@/components/ui/Typography";
import Button from "@/components/ui/Button";
import Footer from "@/components/ui/Footer";
import Grid from "@/components/ui/Grid";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Tag from "@/components/ui/Tag";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { BookItem } from "@/lib/bookUtils";
import {
  Search,
  Loader2,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import axios from "axios";

const POPULAR_SEARCHES = [
  "Philosophy",
  "Japanese Literature",
  "Sci-Fi",
  "Psychology",
  "Horror",
  "History",
  "Poetry",
  "Classics",
];

const SOURCE_OPTIONS = [
  { value: "both", label: "All Sources" },
  { value: "google", label: "Google Books" },
  { value: "openlibrary", label: "Open Library" },
];

const FEATURED_COLLECTIONS = [
  {
    id: '1',
    title: 'Slow Reading',
    description: 'Books that deserve your full attention and time.',
  },
  {
    id: '2',
    title: 'Award Winners',
    description: 'Pulitzer, Booker, Nobel Prize winners and finalists.',
  },
  {
    id: '3',
    title: 'Hidden Gems',
    description: 'Underrated masterpieces waiting to be discovered.',
  },
  {
    id: '4',
    title: 'Classics',
    description: 'Timeless works that have shaped literature.',
  },
  {
    id: '5',
    title: 'Modern Literature',
    description: 'Contemporary voices defining our era.',
  },
];

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("both");
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useCallback(async (searchQuery: string, searchSource: string) => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError("");
    setSearched(true);
    
    try {
      const response = await axios.get("/api/books/search", {
        params: {
          q: searchQuery.trim(),
          source: searchSource,
        },
      });
      setBooks(response.data.data?.books || []);
    } catch (err) {
      console.error("Search error:", err);
      setError("Failed to search for books. Please try again.");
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
      
      {/* Search Hero */}
      <Section background="ivory" spacing="normal">
        <Container>
          <div style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto', padding: '40px 0' }}>
            <Typography variant="display" style={{ marginBottom: 16 }}>
              Discover Your Next Great Read
            </Typography>
            <Typography variant="body-lg" style={{ color: 'var(--text-secondary)', marginBottom: 40 }}>
              Explore millions of books across genres, eras, and traditions. Find the perfect book for your mood, moment, or curiosity.
            </Typography>

            {/* Search Bar */}
            <form onSubmit={handleSubmit} style={{ maxWidth: 600, margin: '0 auto' }}>
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 8,
                  boxShadow: 'var(--shadow-subtle)',
                }}
              >
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search
                    size={18}
                    style={{
                      position: 'absolute',
                      left: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by title, author, or topic..."
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      color: 'var(--text-primary)',
                      fontSize: 15,
                      padding: '12px 14px 12px 44px',
                      fontFamily: 'inherit',
                    }}
                  />
                </div>

                {/* Source selector */}
                <div style={{ position: 'relative' }}>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    style={{
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-secondary)',
                      padding: '0 32px 0 12px',
                      fontSize: 13,
                      cursor: 'pointer',
                      height: '100%',
                      fontFamily: 'inherit',
                      outline: 'none',
                      appearance: 'none',
                    }}
                  >
                    {SOURCE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value} style={{ background: 'var(--bg-surface)' }}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-walnut)',
                    color: 'var(--bg-ivory)',
                    border: 'none',
                    cursor: loading || !query.trim() ? 'not-allowed' : 'pointer',
                    fontWeight: 600,
                    fontSize: 14,
                    opacity: loading || !query.trim() ? 0.6 : 1,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {loading ? (
                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  ) : (
                    <Search size={18} />
                  )}
                  Search
                </button>
              </div>
            </form>
          </div>
        </Container>
      </Section>

      {/* Popular Searches */}
      {!searched && (
        <Section spacing="normal">
          <Container>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <Typography variant="h3" style={{ marginBottom: 8 }}>
                Explore by Topic
              </Typography>
              <Typography variant="body" style={{ color: 'var(--text-secondary)' }}>
                Browse curated collections and popular categories
              </Typography>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              {POPULAR_SEARCHES.map((term) => (
                <Tag
                  key={term}
                  label={term}
                  onClick={() => {
                    setQuery(term);
                    search(term, source);
                  }}
                />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Featured Collections */}
      {!searched && (
        <Section background="cream" spacing="normal">
          <Container>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <Typography variant="h3" style={{ marginBottom: 8 }}>
                Curated Collections
              </Typography>
              <Typography variant="body" style={{ color: 'var(--text-secondary)' }}>
                Hand-picked selections for every reader
              </Typography>
            </div>
            <Grid cols={{ sm: 1, md: 2, lg: 3, xl: 5 }} gap={20}>
              {FEATURED_COLLECTIONS.map((collection) => (
                <div
                  key={collection.id}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 24,
                    cursor: 'pointer',
                    transition: 'all var(--transition-normal)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.borderColor = 'var(--border-strong)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-medium)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
                  }}
                  onClick={() => {
                    setQuery(collection.title);
                    search(collection.title, source);
                  }}
                >
                  <Typography variant="h4" style={{ marginBottom: 8 }}>
                    {collection.title}
                  </Typography>
                  <Typography variant="body-sm" style={{ color: 'var(--text-secondary)' }}>
                    {collection.description}
                  </Typography>
                </div>
              ))}
            </Grid>
          </Container>
        </Section>
      )}

      {/* Error */}
      {error && (
        <Section spacing="tight">
          <Container>
            <div
              style={{
                maxWidth: 700,
                margin: '0 auto',
                background: 'var(--warning-bg)',
                border: '1px solid var(--accent-bronze)',
                borderRadius: 'var(--radius-lg)',
                padding: '16px',
                color: 'var(--accent-walnut)',
                fontSize: 14,
              }}
            >
              {error}
            </div>
          </Container>
        </Section>
      )}

      {/* Loading skeletons */}
      {loading && (
        <Section spacing="normal">
          <Container>
            <Grid cols={{ sm: 2, md: 3, lg: 4 }} gap={24}>
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} size="md" />
              ))}
            </Grid>
          </Container>
        </Section>
      )}

      {/* Results */}
      {!loading && searched && books.length > 0 && (
        <Section spacing="normal">
          <Container>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 32,
              }}
            >
              <Typography variant="h3">
                {books.length} Results for "{query}"
              </Typography>
            </div>
            <Grid cols={{ sm: 2, md: 3, lg: 4 }} gap={24}>
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onReadClick={setSelectedBook}
                  onAuthRequired={() => setAuthOpen(true)}
                />
              ))}
            </Grid>
          </Container>
        </Section>
      )}

      {/* Empty state */}
      {!loading && searched && books.length === 0 && !error && (
        <Section spacing="normal">
          <Container>
            <div
              style={{
                textAlign: 'center',
                padding: '80px 20px',
                color: 'var(--text-muted)',
              }}
            >
              <BookOpen size={56} style={{ marginBottom: 16, opacity: 0.4 }} />
              <Typography variant="h3" style={{ marginBottom: 8 }}>
                No books found
              </Typography>
              <Typography variant="body" style={{ marginBottom: 24 }}>
                Try a different search term or change the source filter.
              </Typography>
              <Button variant="outline" size="md" onClick={() => setSearched(false)}>
                Browse Collections
              </Button>
            </div>
          </Container>
        </Section>
      )}

      {/* Book Reader */}
      <BookReader book={selectedBook} onClose={() => setSelectedBook(null)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <Footer />

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
