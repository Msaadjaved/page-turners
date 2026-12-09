
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBook } from "@/lib/books";
import ReviewSection from "@/components/review-section";

// SSR (ƒ): rendered on each request, from the database. No loading.tsx wraps
// this page (the list's loading state is in the route group (list)), so an
// unknown slug answers a real 404, not a 200.
type BookPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBook(slug);

  if (!book) {
    return {
      title: "Book Not Found",
    };
  }

  return {
    title: book.title,
    description: book.summary,
  };
}

export default async function BookDetailPage({
  params,
}: BookPageProps) {
  const { slug } = await params;
  const book = await getBook(slug);

  if (!book) {
    notFound();
  }

  return (
    <article>
      <Link href="/books">← Back to all books</Link>

      <div>
        <p>{book.genre}</p>

        <h1>{book.title}</h1>

        <p>By {book.author}</p>

        <p>Published in {book.year}</p>

        <Link href={`/books/${book.slug}/edit`} className="edit-link">
          Edit this book
        </Link>

        <section>
          <h2>About this book</h2>
          <p>{book.summary}</p>
        </section>
      </div>

      <ReviewSection slug={book.slug} />
    </article>
  );
}
