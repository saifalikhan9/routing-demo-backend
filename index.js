import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = 4000;

// 1. MIDDLEWARE
app.use(express.json()); // Allow parsing JSON body

// 2. CORS SETUP
// Explicitly allow requests only from the Frontend URL
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000", // Vite default port
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 3. DUMMY DATA (Acting as a database)
let books = [
  { id: 1, title: "The Pragmatic Programmer", author: "Andy Hunt", year: 1999 },
  { id: 2, title: "Clean Code", author: "Robert C. Martin", year: 2008 },
  { id: 3, title: "Atomic Habits", author: "James Clear", year: 2018 },
];

const reviews = [
  {
    id: 101,
    bookId: 1,
    user: "Alice",
    comment: "Changed my career!",
    rating: 5,
  },
  { id: 102, bookId: 1, user: "Bob", comment: "Classic read.", rating: 4 },
  {
    id: 103,
    bookId: 2,
    user: "Charlie",
    comment: "Great for juniors.",
    rating: 5,
  },
];

// 4. ROUTE HANDLERS

// GET /api/books (Supports ?query=... filter)
app.get("/api/books", (req, res) => {
  const { query } = req.query;
  console.log(`[GET] Fetching books. Query: ${query || "None"}`);

  if (query) {
    const filtered = books.filter((b) =>
      b.title.toLowerCase().includes(query.toLowerCase()),
    );
    return res.json(filtered);
  }

  res.json(books);
});

// GET /api/books/:id (Dynamic Route)
app.get("/api/books/:id", (req, res) => {
  console.log(`[GET] Fetching book ID: ${req.params.id}`);
  const book = books.find((b) => b.id === parseInt(req.params.id));

  if (!book) return res.status(404).json({ error: "Not found" });

  res.json(book);
});

// POST /api/books (Create)
app.post("/api/books", (req, res) => {
  console.log("[POST] Creating new book...");

  const newBook = {
    id: books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1, // Auto-increment ID
    ...req.body,
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// PUT /api/books/:id (Full Replacement)
app.put("/api/books/:id", (req, res) => {
  console.log(`[PUT] Replacing book ID: ${req.params.id}`);
  const id = parseInt(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) return res.status(404).json({ error: "Not found" });

  // PUT replaces the entire object. We keep the ID, but overwrite the rest.
  const replacementBook = { id, ...req.body };
  books[index] = replacementBook;

  res.json(replacementBook);
});

// PATCH /api/books/:id (Partial Update)
app.patch("/api/books/:id", (req, res) => {
  console.log(`[PATCH] Patching book ID: ${req.params.id}`);
  const book = books.find((b) => b.id === parseInt(req.params.id));

  if (!book) return res.status(404).json({ error: "Not found" });

  // Merge existing book data with new data
  Object.assign(book, req.body);

  res.json(book);
});

// DELETE /api/books/:id
app.delete("/api/books/:id", (req, res) => {
  console.log(`[DELETE] Removing book ID: ${req.params.id}`);
  const initialLength = books.length;
  books = books.filter((b) => b.id !== parseInt(req.params.id));

  if (books.length === initialLength) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.json({ message: "Deleted successfully" });
});

// GET /api/books/:id/reviews (Nested Route)
app.get("/api/books/:id/reviews", (req, res) => {
  console.log(`[GET] Fetching reviews for book ID: ${req.params.id}`);
  const bookReviews = reviews.filter(
    (r) => r.bookId === parseInt(req.params.id),
  );
  res.json({ reviews: bookReviews });
});

// 5. START SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 Ready to accept requests from ${process.env.FRONTEND_URL}}`);
});
