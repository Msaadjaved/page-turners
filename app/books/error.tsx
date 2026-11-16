"use client";

type BooksErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function BooksError({
  error,
  retry,
}: BooksErrorProps) {
  return (
    <section className="py-20 text-center">
      <p className="text-sm font-bold tracking-[0.3em] text-red-700">
        SOMETHING WENT WRONG
      </p>

      <h2 className="mt-4 text-3xl font-bold">
        We couldn&apos;t load the books.
      </h2>

      <p className="mt-3 text-gray-600">
        Please try again. Your next great read is waiting.
      </p>

      {process.env.NODE_ENV === "development" && (
        <p className="mt-4 text-sm text-gray-500">
          {error.message}
        </p>
      )}

      <button
        onClick={() => retry()}
        className="mt-8 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
      >
        Try again
      </button>
    </section>
  );
}
