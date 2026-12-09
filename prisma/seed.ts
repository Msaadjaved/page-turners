// npm run reset-data: empties the two tables, then inserts data/seed/*.json.
// Runs outside Next.js, so it creates its own client instead of importing lib/prisma.ts.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function seed<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(`data/seed/${file}`, "utf8"));
}

type SeedBook = {
  id: number;
  title: string;
  slug: string;
  author: string;
  genre: string;
  year: number;
  summary: string;
};
type SeedReview = {
  id: number;
  bookId: number;
  reviewer: string;
  rating: number;
  comment: string;
  helpful: number;
  createdAt: string;
};

async function main() {
  const books = await seed<SeedBook[]>("books.json");
  const reviews = await seed<SeedReview[]>("reviews.json");

  await prisma.$executeRaw`TRUNCATE TABLE "Review", "Book" RESTART IDENTITY`;
  // The seed keeps the ids of the JSON files, so the reviews point to the right books
  await prisma.book.createMany({ data: books });
  await prisma.review.createMany({
    data: reviews.map((review) => ({ ...review, createdAt: new Date(review.createdAt) })),
  });
  // Inserting explicit ids does not move the sequences: without this, the next
  // new book or review would get id 1, and the insert would fail
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Book"', 'id'), (SELECT MAX(id) FROM "Book"))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Review"', 'id'), (SELECT MAX(id) FROM "Review"))`;
  console.log(`Seeded ${books.length} books, ${reviews.length} reviews`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
