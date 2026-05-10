import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Book from "@/models/Book";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { BookItem } from "@/lib/bookUtils";

// POST /api/books/save — save a book to the user's library
export async function POST(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const book: BookItem = await req.json();

    if (!book.id || !book.title) {
      return errorResponse("Invalid book data");
    }

    await dbConnect();

    // Upsert the book in DB for caching
    await Book.findOneAndUpdate(
      { externalId: book.id },
      {
        externalId: book.id,
        source: book.source,
        title: book.title,
        authors: book.authors,
        thumbnail: book.thumbnail,
        description: book.description,
        publishedDate: book.publishedDate,
        pageCount: book.pageCount,
        categories: book.categories,
        previewLink: book.previewLink,
      },
      { upsert: true, new: true }
    );

    // Add book id to user's savedBooks (if not already there)
    const user = await User.findByIdAndUpdate(
      authUser.userId,
      { $addToSet: { savedBooks: book.id } },
      { new: true }
    ).select("savedBooks");

    return successResponse({ savedBooks: user?.savedBooks || [] });
  } catch (err) {
    console.error("[Books/Save]", err);
    return errorResponse("Failed to save book", 500);
  }
}

// DELETE /api/books/save — remove a book from the user's library
export async function DELETE(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { bookId } = await req.json();
    if (!bookId) return errorResponse("bookId is required");

    await dbConnect();

    const user = await User.findByIdAndUpdate(
      authUser.userId,
      { $pull: { savedBooks: bookId } },
      { new: true }
    ).select("savedBooks");

    return successResponse({ savedBooks: user?.savedBooks || [] });
  } catch (err) {
    console.error("[Books/Save DELETE]", err);
    return errorResponse("Failed to remove book", 500);
  }
}

// GET /api/books/save — get user's saved books (full metadata)
export async function GET(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    await dbConnect();

    const user = await User.findById(authUser.userId).select("savedBooks");
    if (!user) return errorResponse("User not found", 404);

    const books = await Book.find({
      externalId: { $in: user.savedBooks },
    });

    return successResponse({ books });
  } catch (err) {
    console.error("[Books/Save GET]", err);
    return errorResponse("Failed to fetch saved books", 500);
  }
}
