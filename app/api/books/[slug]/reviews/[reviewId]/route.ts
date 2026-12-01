import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { getBookBySlug } from "@/data/books";
import { jsonError, serverError } from "@/lib/http";
import { deleteReview, isValidSlug, parseId } from "@/lib/reviews";

type Context = RouteContext<"/api/books/[slug]/reviews/[reviewId]">;

// DELETE /api/books/the-hobbit/reviews/1: 204 (empty body), 400, 404
export async function DELETE(_request: NextRequest, ctx: Context) {
  const { slug, reviewId } = await ctx.params;
  const id = parseId(reviewId);
  if (!isValidSlug(slug) || id === null) {
    return jsonError(400, "The slug or the review id is not valid");
  }

  const book = getBookBySlug(slug);
  if (!book) return jsonError(404, "Book not found");

  try {
    if (!(await deleteReview(book.id, id))) return jsonError(404, "Review not found");
    revalidatePath("/books");
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
