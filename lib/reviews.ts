// Server-only data layer for the reviews, on PostgreSQL through Prisma.
// Milestone 3: same functions as in milestone 2, the JSON file is replaced by the database.
import "server-only";
import type { Review as ReviewRow } from "@/generated/prisma/client";
import { bookFields, hasCode, type Book } from "@/lib/books";
import { prisma } from "@/lib/prisma";

export type Review = {
  id: number;
  bookId: number;
  reviewer: string;
  rating: number; // 1 to 5
  comment: string;
  helpful: number; // how many readers found it helpful
  createdAt: string; // ISO 8601
};

export type ReviewInput = Pick<Review, "reviewer" | "rating" | "comment">;

export type BookWithRating = Book & {
  averageRating: number | null; // null: no review yet
  reviewCount: number;
};

// A slow database, to keep the loading states visible: DEMO_LATENCY_MS=0 turns it off
const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 600);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// The row has a Date; the API and the pages use an ISO string
function toReview(row: ReviewRow): Review {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

// The slug comes from the URL: only lowercase letters, digits and dashes
export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

// The id comes from the URL, so it is a string: "2" -> 2, "abc" or "2.5" -> null
export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

// Every book (or the books of one genre), with its average rating and its number
// of reviews. Two queries for the whole list, not one per book.
export async function getBooksWithRatings(genre?: string): Promise<BookWithRating[]> {
  await wait(LATENCY_MS);
  const [books, stats] = await Promise.all([
    prisma.book.findMany({
      select: bookFields,
      // mode "insensitive": ?genre=fantasy finds "Fantasy"
      where: genre ? { genre: { equals: genre, mode: "insensitive" } } : undefined,
      orderBy: { id: "asc" },
    }),
    prisma.review.groupBy({ by: ["bookId"], _avg: { rating: true }, _count: { _all: true } }),
  ]);
  const byBook = new Map(stats.map((s) => [s.bookId, s]));
  return books.map((book) => {
    const s = byBook.get(book.id);
    const average = s?._avg.rating ?? null;
    return {
      ...book,
      averageRating: average === null ? null : Math.round(average * 10) / 10,
      reviewCount: s?._count._all ?? 0,
    };
  });
}

// The books that have at least one review, best average first, then the most reviewed
export async function getTopRated(): Promise<BookWithRating[]> {
  const books = await getBooksWithRatings();
  return books
    .filter((book) => book.averageRating !== null)
    .sort(
      (a, b) =>
        (b.averageRating ?? 0) - (a.averageRating ?? 0) || b.reviewCount - a.reviewCount,
    );
}

// Newest first
export async function getReviews(bookId: number): Promise<Review[]> {
  await wait(LATENCY_MS);
  const rows = await prisma.review.findMany({ where: { bookId }, orderBy: { createdAt: "desc" } });
  return rows.map(toReview);
}

// undefined: the book was deleted in the meantime (P2003, the foreign key refused it)
export async function createReview(
  bookId: number,
  input: ReviewInput,
): Promise<Review | undefined> {
  try {
    return toReview(await prisma.review.create({ data: { bookId, ...input } }));
  } catch (err) {
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

// false: no such review for this book. bookId in the where: a review is only
// reachable through the URL of its own book.
export async function deleteReview(bookId: number, reviewId: number): Promise<boolean> {
  const { count } = await prisma.review.deleteMany({ where: { id: reviewId, bookId } });
  return count === 1;
}

// One more "helpful". increment: one UPDATE ... SET helpful = helpful + 1 in the
// database, never read then written, so 20 clicks at once give 20 more.
// undefined: no such review for this book (P2025).
export async function markHelpful(bookId: number, reviewId: number): Promise<Review | undefined> {
  try {
    return toReview(
      await prisma.review.update({
        where: { id: reviewId, bookId },
        data: { helpful: { increment: 1 } },
      }),
    );
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}
