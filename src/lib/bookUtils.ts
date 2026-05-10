/**
 * Book type shared between client and server
 */
export interface BookItem {
  id: string;
  source: "google" | "openlibrary";
  title: string;
  authors: string[];
  thumbnail: string;
  description: string;
  publishedDate: string;
  pageCount: number;
  categories: string[];
  previewLink: string;
  gutenbergId?: number;
}

/**
 * Transform Google Books API response item to BookItem
 */
export function transformGoogleBook(item: GoogleBookVolume): BookItem {
  const info = item.volumeInfo;
  return {
    id: `google_${item.id}`,
    source: "google",
    title: info.title || "Untitled",
    authors: info.authors || ["Unknown Author"],
    thumbnail:
      info.imageLinks?.thumbnail ||
      info.imageLinks?.smallThumbnail ||
      "",
    description: info.description || "",
    publishedDate: info.publishedDate || "",
    pageCount: info.pageCount || 0,
    categories: info.categories || [],
    previewLink: info.previewLink || "",
  };
}

/**
 * Transform Open Library search result to BookItem
 */
export function transformOpenLibraryBook(item: OpenLibraryDoc): BookItem {
  const coverId = item.cover_i;
  return {
    id: `ol_${item.key.replace("/works/", "")}`,
    source: "openlibrary",
    title: item.title || "Untitled",
    authors: item.author_name || ["Unknown Author"],
    thumbnail: coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : "",
    description: item.first_sentence?.[0] || "",
    publishedDate: item.first_publish_year?.toString() || "",
    pageCount: item.number_of_pages_median || 0,
    categories: item.subject?.slice(0, 3) || [],
    previewLink: `https://openlibrary.org${item.key}`,
  };
}

// ---- Raw API types ----
export interface GoogleBookVolume {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    publishedDate?: string;
    pageCount?: number;
    categories?: string[];
    previewLink?: string;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
  };
}

export interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_sentence?: string[];
  first_publish_year?: number;
  number_of_pages_median?: number;
  subject?: string[];
}
