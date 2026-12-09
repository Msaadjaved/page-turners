import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { deleteBook, getBook, updateBook } from "@/lib/books";
import { jsonError, readJson, serverError } from "@/lib/http";
import { isValidSlug } from "@/lib/reviews";
import { validateBookInput } from "@/lib/validate";

type Context = RouteContext<"/api/books/[slug]">;

// GET /api/books/the-hobbit: 200, 400 (bad slug), 404 (no such book)
export async function GET(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  if (!isValidSlug(slug)) return jsonError(400, "The slug is not valid");

  try {
    const book = await getBook(slug);
    if (!book) return jsonError(404, "Book not found");
    return Response.json(book);
  } catch (err) {
    return serverError(err);
  }
}

// PUT /api/books/the-hobbit: { title, author, genre, year, summary }
// 200, 400 (bad slug or JSON), 404 (no such book), 422 (invalid fields).
// The slug does not change, so the links to the book keep working.
export async function PUT(request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  if (!isValidSlug(slug)) return jsonError(400, "The slug is not valid");

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateBookInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid book", result.fields);

  try {
    const book = await updateBook(slug, result.data);
    if (!book) return jsonError(404, "Book not found");
    revalidatePath("/books");
    return Response.json(book);
  } catch (err) {
    return serverError(err);
  }
}

// DELETE /api/books/the-hobbit: 204 (its reviews are deleted too), 400, 404
export async function DELETE(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  if (!isValidSlug(slug)) return jsonError(400, "The slug is not valid");

  try {
    if (!(await deleteBook(slug))) return jsonError(404, "Book not found");
    revalidatePath("/books");
    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}
