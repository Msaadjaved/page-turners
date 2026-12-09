import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="text-center py-20">
      <p className="text-sm font-bold tracking-[0.3em] text-green-800">
        PAGE NOT FOUND
      </p>

      <h1 className="text-6xl font-bold mt-6">
        404
      </h1>

      <h2 className="text-2xl font-semibold mt-4">
        This page seems to have wandered off.
      </h2>

      <p className="text-gray-600 mt-4">
        Sorry, we couldn&apos;t find the book or page you were looking for.
      </p>

      <Link
        href="/books"
        className="inline-block mt-8 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
      >
        Explore our books
      </Link>
    </section>
  );
}
