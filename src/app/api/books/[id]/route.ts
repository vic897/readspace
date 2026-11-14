import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Book ID is required" },
        { status: 400 }
      );
    }

    // Parse ID to determine source
    let source: "google" | "openlibrary";
    let externalId: string;

    if (id.startsWith("google_")) {
      source = "google";
      externalId = id.replace("google_", "");
    } else if (id.startsWith("ol_")) {
      source = "openlibrary";
      externalId = id.replace("ol_", "");
    } else {
      return NextResponse.json(
        { error: "Invalid ID format. Must start with 'google_' or 'ol_'" },
        { status: 400 }
      );
    }

    let bookItem;

    if (source === "google") {
      bookItem = await fetchGoogleBook(externalId);
    } else {
      bookItem = await fetchOpenLibraryBook(externalId);
    }

    if (!bookItem) {
      return NextResponse.json(
        { error: "Book not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(bookItem);
  } catch (error) {
    console.error("Error fetching book:", error);
    return NextResponse.json(
      { error: "Failed to fetch book" },
      { status: 500 }
    );
  }
}

async function fetchGoogleBook(googleId: string) {
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes/${googleId}`
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return transformGoogleBook(data);
  } catch (error) {
    console.error("Error fetching from Google Books:", error);
    return null;
  }
}

async function fetchOpenLibraryBook(olId: string) {
  try {
    const response = await fetch(
      `https://openlibrary.org/works/${olId}.json`
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return transformOpenLibraryBook(data);
  } catch (error) {
    console.error("Error fetching from Open Library:", error);
    return null;
  }
}

function transformGoogleBook(item: GoogleBookVolume): BookItem {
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

function transformOpenLibraryBook(item: OpenLibraryWork): BookItem {
  const coverId = item.covers?.[0];
  const authors = item.authors?.map((a) => a.name) || ["Unknown Author"];
  const subjects = item.subjects?.map((s) => s) || [];
  
  // Handle description which can be string or object with value
  let description = "";
  if (item.description) {
    if (typeof item.description === "string") {
      description = item.description;
    } else if (item.description.value) {
      description = item.description.value;
    }
  }
  
  return {
    id: `ol_${item.key.replace("/works/", "")}`,
    source: "openlibrary",
    title: item.title || "Untitled",
    authors: authors,
    thumbnail: coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : "",
    description: description,
    publishedDate: item.first_publish_date?.substring(0, 4) || "",
    pageCount: 0, // Open Library doesn't always provide page count
    categories: subjects.slice(0, 3),
    previewLink: `https://openlibrary.org${item.key}`,
  };
}

// ---- Raw API types ----
interface GoogleBookVolume {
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

interface OpenLibraryWork {
  key: string;
  title: string;
  authors?: Array<{ name: string }>;
  covers?: number[];
  description?: { value: string } | string;
  first_publish_date?: string;
  subjects?: string[];
}

interface BookItem {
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
