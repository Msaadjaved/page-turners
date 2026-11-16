# Project proposal

* Name: Muhammad Saad JAVED
* Project title: Page Turners
* Pitch (one sentence): A book club website where members add the books they read and post reviews, with a ranking of the best-rated books.
* Target users: Friends and students who read together and want to keep track of their books and opinions.

## Pages

| URL | Content | Dynamic segment? | Rendering strategy and why |
|---|---|---|---|
| / | Presentation of the club and a link to the book list | No | Static (SSG): fixed content, SEO entry point |
| /books | List of all books with average rating, filter by genre | No | ISR (revalidate = 60): the list and average ratings change only when a book or review is added, so a one-minute delay is acceptable and the page stays fast |
| /books/[slug] | Book details (author, year, summary), its reviews, a form to post a review and a delete button on each review | Yes | Dynamic (SSR): reviews must appear right after posting. Public and indexable, with its own title and description per book for SEO |
| /books/[slug]/edit | Form to edit a book | Yes | Dynamic (SSR): the form must be pre-filled with the current data. Client Component form inside a Server Component page |
| /books/new | Form to add a book | No | Static shell with a Client Component form: the form needs interactivity, and the page has no data to fetch |
| /top-rated | Ranking of books by average rating | No | Dynamic (force-dynamic): computed from all reviews, must always be up to date |

## Data

Entities:
* Book: id, title, slug, author, genre, year, summary
* Review: id, bookId, reviewer (free text, no login), rating (1 to 5), comment, createdAt

Relation: one Book has many Reviews (one-to-many).

## Write actions

* Create a book (`/books/new`)
* Edit a book (`/books/[slug]/edit`)
* Post a review on a book (`/books/[slug]`)
* Delete a review (`/books/[slug]`)

No login: anyone can write, so the app has no ownership checks. This is accepted for the course.

## Repository

GitHub URL: https://github.com/Msaadjaved/page-turners