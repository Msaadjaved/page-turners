import type { Metadata } from "next";
import Link from "next/link";
import { books } from "@/data/books";

export const metadata: Metadata = {
  title: "Books",
  description:
    "Explore our collection of books and discover your next great read.",
};

export const revalidate = 60;

export default async function BooksPage() {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return (
    <section>
      <div>
        <p>THE COLLECTION</p>
        <h1>Explore our books</h1>
        <p>
          Discover stories, explore different genres, and find
          your next favorite read.
        </p>
      </div>

      <div>
        {books.map((book) => (
          <article key={book.id}>
            <p>{book.genre}</p>

            <h2>{book.title}</h2>

            <p>By {book.author}</p>

            <p>Published in {book.year}</p>

            <Link href={`/books/${book.slug}`}>
              View book details
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
