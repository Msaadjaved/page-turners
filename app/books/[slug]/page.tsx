
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookBySlug } from "@/data/books";
import ReviewSection from "@/components/review-section";

type BookPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = getBookBySlug(slug);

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
  const book = getBookBySlug(slug);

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

        <section>
          <h2>About this book</h2>
          <p>{book.summary}</p>
        </section>
      </div>

      <ReviewSection slug={book.slug} />
    </article>
  );
}
