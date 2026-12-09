// Server-only data layer for the books, on PostgreSQL through Prisma.
// Milestone 3: the books moved from data/books.ts into the database.
import "server-only";
import { cache } from "react";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { BookInput } from "@/lib/validate";

export type Book = {
  id: number;
  title: string;
  slug: string;
  author: string;
  genre: string;
  year: number;
  summary: string;
};

// Only the public fields: createdAt stays in the database
export const bookFields = {
  id: true,
  title: true,
  slug: true,
  author: true,
  genre: true,
  year: true,
  summary: true,
} as const;

// P2002: a unique value already exists (the slug). P2025: no row matches the where.
export function hasCode(err: unknown, code: "P2002" | "P2025" | "P2003"): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

// "The Hobbit!" -> "the-hobbit", "Amélie" -> "amelie". Always passes isValidSlug.
export function slugify(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
  // "new" is taken by the page /books/new
  if (slug === "" || slug === "new") return `${slug || "book"}-book`;
  return slug;
}

// cache(): generateMetadata and the page run one query per request, not two
export const getBook = cache(async (slug: string): Promise<Book | undefined> => {
  return (await prisma.book.findUnique({ where: { slug }, select: bookFields })) ?? undefined;
});

// "duplicate": another book already has the slug of this title (the route answers 409)
export async function createBook(input: BookInput): Promise<Book | "duplicate"> {
  try {
    return await prisma.book.create({
      data: { ...input, slug: slugify(input.title) },
      select: bookFields,
    });
  } catch (err) {
    if (hasCode(err, "P2002")) return "duplicate";
    throw err;
  }
}

// PUT replaces every field but the slug: the URL of the book does not change.
// undefined: no such book.
export async function updateBook(slug: string, input: BookInput): Promise<Book | undefined> {
  try {
    return await prisma.book.update({ where: { slug }, data: input, select: bookFields });
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

// Its reviews go with it (onDelete: Cascade). false: no such book.
export async function deleteBook(slug: string): Promise<boolean> {
  const { count } = await prisma.book.deleteMany({ where: { slug } });
  return count === 1;
}
