"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Book } from "@/lib/books";

type ApiError = { error?: string; fields?: Record<string, string> };

// Without book: POST /api/books (201). With book: PUT /api/books/[slug] (200).
// Then go to the page of the book. router.refresh() drops the old pages kept by
// the browser, so the list and the book show the new data.
export default function BookForm({ book }: { book?: Book }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const res = await fetch(book ? `/api/books/${book.slug}` : "/api/books", {
        method: book ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.get("title"),
          author: data.get("author"),
          genre: data.get("genre"),
          // An input gives a string: the API expects a number. Empty -> null, refused by the API
          year: data.get("year") === "" ? null : Number(data.get("year")),
          summary: data.get("summary"),
        }),
      });
      if (res.ok) {
        const saved: Book = await res.json();
        router.push(`/books/${saved.slug}`);
        router.refresh();
        return; // the button stays on "Saving..." while the next page loads
      }
      // 400, 404, 409, 422: { error, fields? }
      const body: ApiError = await res.json().catch(() => ({}));
      setError(body.error ?? `The API answered ${res.status}`);
      setFields(body.fields ?? {});
    } catch {
      setError("Network error");
    }
    setPending(false);
  }

  // Links an input to its error message for screen readers
  function aria(name: string) {
    return {
      id: name,
      name,
      "aria-invalid": Boolean(fields[name]),
      "aria-describedby": fields[name] ? `${name}-error` : undefined,
    };
  }

  function fieldError(name: string) {
    return (
      fields[name] && (
        <p id={`${name}-error`} className="state-error">
          {fields[name]}
        </p>
      )
    );
  }

  return (
    <form onSubmit={submit} noValidate className="book-form">
      <label htmlFor="title">Title</label>
      <input {...aria("title")} type="text" defaultValue={book?.title} />
      {fieldError("title")}

      <label htmlFor="author">Author</label>
      <input {...aria("author")} type="text" defaultValue={book?.author} />
      {fieldError("author")}

      <label htmlFor="genre">Genre</label>
      <input {...aria("genre")} type="text" placeholder="Fantasy" defaultValue={book?.genre} />
      {fieldError("genre")}

      <label htmlFor="year">Year</label>
      <input {...aria("year")} type="number" inputMode="numeric" defaultValue={book?.year} />
      {fieldError("year")}

      <label htmlFor="summary">Summary</label>
      <textarea {...aria("summary")} rows={5} defaultValue={book?.summary} />
      {fieldError("summary")}

      {error && (
        <p role="alert" className="state-error">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending}>
        {pending ? "Saving..." : book ? "Save the changes" : "Add the book"}
      </button>
    </form>
  );
}
