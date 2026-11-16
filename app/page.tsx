
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Discover books, share your thoughts, and explore the Page Turners book club.",
};

export default function HomePage() {
  return (
    <section>
      <div>
        <p>WELCOME TO PAGE TURNERS</p>

        <h1>
          Every book has a story.
          <br />
          Every reader has a voice.
        </h1>

        <p>
          Discover your next favorite book, share your reviews,
          and see what other readers are enjoying.
        </p>

        <Link href="/books">Explore our books</Link>
      </div>

      <section>
        <h2>Discover. Read. Share.</h2>
        <p>
          Page Turners brings readers together through books,
          honest reviews, and shared recommendations.
        </p>
      </section>
    </section>
  );
}
