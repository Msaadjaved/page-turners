import type { Metadata } from "next";
import BooksExplorer from "@/components/books-explorer";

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
  // The list itself is loaded in the browser from GET /api/books
  return (
    <section>
      <BooksExplorer />
    </section>
  );
}
