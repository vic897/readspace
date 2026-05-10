import { NextRequest } from "next/server";
import {
  transformGoogleBook,
  transformOpenLibraryBook,
  GoogleBookVolume,
  OpenLibraryDoc,
} from "@/lib/bookUtils";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");
  const source = searchParams.get("source") || "both"; // google | openlibrary | both

  if (!query || query.trim().length < 2) {
    return errorResponse("Query must be at least 2 characters");
  }

  try {
    const results: ReturnType<typeof transformGoogleBook>[] = [];

    // ---- Google Books ----
    if (source === "google" || source === "both") {
      const apiKey = process.env.GOOGLE_BOOKS_API_KEY
        ? `&key=${process.env.GOOGLE_BOOKS_API_KEY}`
        : "";
      const googleUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
        query
      )}&maxResults=10${apiKey}`;

      const googleRes = await fetch(googleUrl, { next: { revalidate: 300 } });
      if (googleRes.ok) {
        const googleData = await googleRes.json();
        const items: GoogleBookVolume[] = googleData.items || [];
        results.push(...items.map(transformGoogleBook));
      }
    }

    // ---- Open Library ----
    if (source === "openlibrary" || source === "both") {
      const olUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(
        query
      )}&limit=10&fields=key,title,author_name,cover_i,first_sentence,first_publish_year,number_of_pages_median,subject`;

      const olRes = await fetch(olUrl, { next: { revalidate: 300 } });
      if (olRes.ok) {
        const olData = await olRes.json();
        const docs: OpenLibraryDoc[] = olData.docs || [];
        results.push(...docs.map(transformOpenLibraryBook));
      }
    }

    return successResponse({ books: results, total: results.length });
  } catch (err) {
    console.error("[Books/Search]", err);
    return errorResponse("Failed to fetch books", 500);
  }
}
