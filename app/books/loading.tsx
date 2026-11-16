export default function BooksLoading() {
  return (
    <section className="py-20 text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-800" />

      <h2 className="mt-6 text-2xl font-semibold">
        Finding your next great read...
      </h2>

      <p className="mt-2 text-gray-600">
        Please wait while we load the books.
      </p>
    </section>
  );
}
