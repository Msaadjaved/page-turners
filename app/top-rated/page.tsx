import type { Metadata } from "next";
import Link from "next/link";
import { getTopRated } from "@/lib/reviews";

export const metadata: Metadata = {
  title: "Top rated",
  description: "The best-rated books of the Page Turners book club.",
};

// Dynamic (force-dynamic): computed from all the reviews, always up to date (ƒ)
export const dynamic = "force-dynamic";

export default async function TopRatedPage() {
  const books = await getTopRated();

  return (
    <article className="ranking">
      <p className="eyebrow">THE RANKING</p>
      <h1>Top rated books</h1>
      {books.length === 0 ? (
        <p>
          No review yet. <Link href="/books">Pick a book</Link> and be the first to rate it.
        </p>
      ) : (
        <ol>
          {books.map((book, index) => (
            <li key={book.id}>
              <span className="rank">{index + 1}</span>
              <div>
                <Link href={`/books/${book.slug}`}>{book.title}</Link>
                <p>By {book.author}</p>
                <p>
                  ★ {book.averageRating} / 5 ({book.reviewCount} review
                  {book.reviewCount > 1 ? "s" : ""})
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
