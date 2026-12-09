// Hand-written validation of the bodies sent to the API.
// No "server-only": a form may reuse it, but the server always checks again.
import type { ReviewInput } from "@/lib/reviews";

export type BookInput = {
  title: string;
  author: string;
  genre: string;
  year: number;
  summary: string;
};

export type FieldErrors = Record<string, string>;

export type Validation<T> = { ok: true; data: T } | { ok: false; fields: FieldErrors };

// The body comes from any client: unknown until each field is checked
function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

// POST /api/books/the-hobbit/reviews: { "reviewer": "Sam", "rating": 4, "comment": "..." }
export function validateReviewInput(body: unknown): Validation<ReviewInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const reviewer = typeof input.reviewer === "string" ? input.reviewer.trim() : "";
  if (reviewer.length < 2 || reviewer.length > 40) fields.reviewer = "Between 2 and 40 characters";

  const rating = input.rating;
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    fields.rating = "A whole number from 1 to 5";
  }

  const comment = typeof input.comment === "string" ? input.comment.trim() : "";
  if (comment.length < 10 || comment.length > 500) fields.comment = "Between 10 and 500 characters";

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { reviewer, rating: rating as number, comment } };
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// POST /api/books and PUT /api/books/the-hobbit:
// { "title", "author", "genre", "year", "summary" }
export function validateBookInput(body: unknown): Validation<BookInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const title = text(input.title);
  if (title.length < 1 || title.length > 120) fields.title = "Between 1 and 120 characters";

  const author = text(input.author);
  if (author.length < 2 || author.length > 80) fields.author = "Between 2 and 80 characters";

  const genre = text(input.genre);
  if (genre.length < 2 || genre.length > 40) fields.genre = "Between 2 and 40 characters";

  const maxYear = new Date().getFullYear() + 1;
  const year = input.year;
  if (typeof year !== "number" || !Number.isInteger(year) || year < 1 || year > maxYear) {
    fields.year = `A whole number from 1 to ${maxYear}`;
  }

  const summary = text(input.summary);
  if (summary.length < 10 || summary.length > 1000) {
    fields.summary = "Between 10 and 1000 characters";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { title, author, genre, year: year as number, summary } };
}
