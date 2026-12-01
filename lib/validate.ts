// Hand-written validation of the bodies sent to the API.
// No "server-only": a form may reuse it, but the server always checks again.
import type { ReviewInput } from "@/lib/reviews";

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
