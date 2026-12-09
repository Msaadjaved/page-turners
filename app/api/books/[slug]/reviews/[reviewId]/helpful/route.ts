import type { NextRequest } from "next/server";
import { getBook } from "@/lib/books";
import { jsonError, serverError } from "@/lib/http";
import { isValidSlug, markHelpful, parseId } from "@/lib/reviews";

type Context = RouteContext<"/api/books/[slug]/reviews/[reviewId]/helpful">;

// POST /api/books/the-hobbit/reviews/1/helpful: no body. 200 with the review and
// its new count, 400 (bad ids), 404 (no such book or review)
export async function POST(_request: NextRequest, ctx: Context) {
  const { slug, reviewId } = await ctx.params;
  const id = parseId(reviewId);
  if (!isValidSlug(slug) || id === null) {
    return jsonError(400, "The slug or the review id is not valid");
  }

  try {
    const book = await getBook(slug);
    if (!book) return jsonError(404, "Book not found");
    const review = await markHelpful(book.id, id);
    if (!review) return jsonError(404, "Review not found");
    return Response.json(review);
  } catch (err) {
    return serverError(err);
  }
}
