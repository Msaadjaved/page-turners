import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookForm from "@/components/book-form";
import DeleteBookButton from "@/components/delete-book-button";
import { getBook } from "@/lib/books";

// SSR (ƒ): the form is filled with the current data of the book, read on each request
export async function generateMetadata({
  params,
}: PageProps<"/books/[slug]/edit">): Promise<Metadata> {
  const book = await getBook((await params).slug);
  return { title: book ? `Edit ${book.title}` : "Book Not Found" };
}

export default async function EditBookPage({ params }: PageProps<"/books/[slug]/edit">) {
  const book = await getBook((await params).slug);
  if (!book) notFound();

  return (
    <article className="form-page">
      <Link href={`/books/${book.slug}`}>← Back to {book.title}</Link>
      <h1>Edit {book.title}</h1>
      {/* A Client Component inside a Server Component page: the book is passed as props */}
      <BookForm book={book} />
      <DeleteBookButton slug={book.slug} title={book.title} />
    </article>
  );
}
