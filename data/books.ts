
export type Book = {
  id: number;
  title: string;
  slug: string;
  author: string;
  genre: string;
  year: number;
  summary: string;
};

export const books: Book[] = [
  {
    id: 1,
    title: "The Hobbit",
    slug: "the-hobbit",
    author: "J.R.R. Tolkien",
    genre: "Fantasy",
    year: 1937,
    summary:
      "Bilbo Baggins, a quiet hobbit, joins a group of dwarves on an unexpected adventure to reclaim their homeland and treasure.",
  },
  {
    id: 2,
    title: "1984",
    slug: "1984",
    author: "George Orwell",
    genre: "Science Fiction",
    year: 1949,
    summary:
      "In a totalitarian society, Winston Smith struggles against constant surveillance and the power of the ruling Party.",
  },
  {
    id: 3,
    title: "Pride and Prejudice",
    slug: "pride-and-prejudice",
    author: "Jane Austen",
    genre: "Romance",
    year: 1813,
    summary:
      "Elizabeth Bennet navigates questions of love, family, class, and first impressions in English society.",
  },
  {
    id: 4,
    title: "The Silent Patient",
    slug: "the-silent-patient",
    author: "Alex Michaelides",
    genre: "Mystery",
    year: 2019,
    summary:
      "A criminal psychotherapist becomes fascinated by a woman who stopped speaking after being accused of murdering her husband.",
  },
  {
    id: 5,
    title: "Dune",
    slug: "dune",
    author: "Frank Herbert",
    genre: "Science Fiction",
    year: 1965,
    summary:
      "Paul Atreides travels to the desert planet Arrakis, where political intrigue and a valuable resource shape humanity's future.",
  },
  {
    id: 6,
    title: "The Great Gatsby",
    slug: "the-great-gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Classic",
    year: 1925,
    summary:
      "Nick Carraway observes the mysterious Jay Gatsby and the glamour, ambition, and tragedy of the Jazz Age.",
  },
];

export function getBookBySlug(slug: string): Book | undefined {
  return books.find((book) => book.slug === slug);
}
