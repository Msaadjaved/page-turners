// Server-only data layer for the reviews. Books stay in data/books.ts.
// In milestone 3, Prisma replaces the JSON file: only this file changes.
import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { books, type Book } from "@/data/books";

export type Review = {
  id: number;
  bookId: number;
  reviewer: string;
  rating: number; // 1 to 5
  comment: string;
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

const FILE = path.join(process.cwd(), "data", "reviews.json");

// Read on every call: edit the file and the next call sees it
async function readAll(): Promise<Review[]> {
  return JSON.parse(await readFile(FILE, "utf8"));
}

async function writeAll(reviews: Review[]): Promise<void> {
  await writeFile(FILE, JSON.stringify(reviews, null, 2) + "\n");
}

// The slug comes from the URL: only lowercase letters, digits and dashes
export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

// The id comes from the URL, so it is a string: "2" -> 2, "abc" or "2.5" -> null
export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function getBooksWithRatings(genre?: string): Promise<BookWithRating[]> {
  await wait(LATENCY_MS);
  const reviews = await readAll();
  return books
    .filter((book) => !genre || book.genre.toLowerCase() === genre.toLowerCase())
    .map((book) => {
      const own = reviews.filter((r) => r.bookId === book.id);
      const total = own.reduce((sum, r) => sum + r.rating, 0);
      return {
        ...book,
        averageRating: own.length ? Math.round((total / own.length) * 10) / 10 : null,
        reviewCount: own.length,
      };
    });
}

// Newest first
export async function getReviews(bookId: number): Promise<Review[]> {
  await wait(LATENCY_MS);
  return (await readAll())
    .filter((r) => r.bookId === bookId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createReview(bookId: number, input: ReviewInput): Promise<Review> {
  const reviews = await readAll();
  const review: Review = {
    id: reviews.reduce((max, r) => Math.max(max, r.id), 0) + 1,
    bookId,
    ...input,
    createdAt: new Date().toISOString(),
  };
  reviews.push(review);
  await writeAll(reviews);
  return review;
}

// false: no such review for this book
export async function deleteReview(bookId: number, reviewId: number): Promise<boolean> {
  const reviews = await readAll();
  const remaining = reviews.filter((r) => !(r.id === reviewId && r.bookId === bookId));
  if (remaining.length === reviews.length) return false;
  await writeAll(remaining);
  return true;
}
