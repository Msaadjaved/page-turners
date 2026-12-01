import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/http";
import { getBooksWithRatings } from "@/lib/reviews";

// GET /api/books, GET /api/books?genre=Fantasy
export async function GET(request: NextRequest) {
  // A string, or null when the parameter is missing
  const genre = request.nextUrl.searchParams.get("genre");
  if (genre !== null && genre.trim() === "") return jsonError(400, "genre cannot be empty");

  try {
    return Response.json(await getBooksWithRatings(genre ?? undefined));
  } catch (err) {
    return serverError(err);
  }
}
