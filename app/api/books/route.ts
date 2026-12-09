import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { createBook } from "@/lib/books";
import { jsonError, readJson, serverError } from "@/lib/http";
import { getBooksWithRatings } from "@/lib/reviews";
import { validateBookInput } from "@/lib/validate";

// GET /api/books, GET /api/books?genre=Fantasy
export async function GET(request: NextRequest) {
  // A string, or null when the parameter is missing
  const genre = request.nextUrl.searchParams.get("genre");
  if (genre !== null && genre.trim() === "") return jsonError(400, "genre cannot be empty");

  try {
    return Response.json(await getBooksWithRatings(genre?.trim() || undefined));
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/books: { title, author, genre, year, summary }
// 201 + Location, 400 (bad JSON), 409 (title already used), 422 (invalid fields)
export async function POST(request: NextRequest) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateBookInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid book", result.fields);

  try {
    // The slug comes from the title and is @unique: 409 when it is taken
    const book = await createBook(result.data);
    if (book === "duplicate") {
      return jsonError(409, "This book is already in the club", {
        title: "A book with this title already exists",
      });
    }
    revalidatePath("/books");
    return Response.json(book, {
      status: 201,
      headers: { Location: `/api/books/${book.slug}` },
    });
  } catch (err) {
    return serverError(err);
  }
}
