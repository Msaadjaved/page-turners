import type { Metadata } from "next";
import BookForm from "@/components/book-form";

export const metadata: Metadata = {
  title: "Add a book",
  description: "Add a book to the Page Turners collection.",
};

// Static shell (○): no data to read. The form is a Client Component.
export default function NewBookPage() {
  return (
    <article className="form-page">
      <h1>Add a book</h1>
      <BookForm />
    </article>
  );
}
