import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { getBook } from "@/lib/books";
import { jsonError, readJson, serverError } from "@/lib/http";
import { createReview, getReviews, isValidSlug } from "@/lib/reviews";
import { validateReviewInput } from "@/lib/validate";

type Context = RouteContext<"/api/books/[slug]/reviews">;

// GET /api/books/the-hobbit/reviews: 200, 400 (bad slug), 404 (no such book)
export async function GET(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  if (!isValidSlug(slug)) return jsonError(400, "The slug is not valid");

  try {
    const book = await getBook(slug);
    if (!book) return jsonError(404, "Book not found");
    return Response.json(await getReviews(book.id));
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/books/the-hobbit/reviews: { reviewer, rating, comment }
// 201 + Location, 400 (bad slug or JSON), 404 (no such book), 422 (invalid fields)
export async function POST(request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  if (!isValidSlug(slug)) return jsonError(400, "The slug is not valid");

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateReviewInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid review", result.fields);

  try {
    const book = await getBook(slug);
    if (!book) return jsonError(404, "Book not found");

    // undefined: the book was deleted between the two queries
    const review = await createReview(book.id, result.data);
    if (!review) return jsonError(404, "Book not found");
    revalidatePath("/books");
    return Response.json(review, {
      status: 201,
      headers: { Location: `/api/books/${slug}/reviews/${review.id}` },
    });
  } catch (err) {
    return serverError(err);
  }
}
