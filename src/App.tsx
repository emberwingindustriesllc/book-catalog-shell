import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Shell } from './components/Shell';
import { BooksList } from './pages/BooksList';
import { BookDetail } from './pages/BookDetail';
import { BookForm } from './components/BookForm';
import { CategoriesList } from './pages/CategoriesList';
import { useBooks } from './hooks/useBooks';
import { useCategories } from './hooks/useCategories';

// Note: Header is rendered inside Shell via its own Outlet route

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shell />}>
          {/* Shell renders Header via Outlet, then child routes */}
          <Route index element={<div />} />
          <Route path="books" element={<BooksListWrapper />} />
          <Route path="books/new" element={<BookFormPage />} />
          <Route path="books/:id" element={<BookDetail />} />
          <Route path="books/:id/edit" element={<EditBookFormPage />} />
          <Route path="categories" element={<CategoriesList />} />
          <Route path="*" element={<Navigate to="/books" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

/** Wrapper that reads the query string and passes it to BooksList. */
function BooksListWrapper() {
  const [query, setQuery] = React.useState('');
  const books = useBooks();
  const categories = useCategories();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') || '');
  }, []);

  return (
    <BooksList initialQuery={query} books={books} categories={categories} />
  );
}

/** Create book form page. */
function BookFormPage() {
  const categories = useCategories();

  return (
    <div style={{
      maxWidth: '560px',
      margin: '0 auto',
      padding: '20px 0',
    }}>
      <BookForm
        book={null}
        categoryOptions={categories.map(c => ({ id: c.id, name: c.name }))}
        onClose={() => window.location.href = '/books'}
      />
    </div>
  );
}

/** Edit book form page. */
function EditBookFormPage() {
  const { id } = useParams<{ id: string }>();
  const books = useBooks();
  const categories = useCategories();
  const book = books.find(b => b.id === id);

  if (!book) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        backgroundColor: 'var(--shell-surface)',
        border: '1px solid var(--shell-border)',
        borderRadius: '8px',
        maxWidth: '560px',
        margin: '0 auto',
      }}>
        <h2 style={{
          margin: '0 0 8px 0',
          fontSize: '1.1rem',
          fontWeight: '600',
          color: 'var(--shell-fg)',
        }}>
          Book Not Found
        </h2>
        <p style={{
          margin: '0 0 16px 0',
          fontSize: '0.8rem',
          color: 'var(--shell-fg-subtle)',
        }}>
          The book you're trying to edit doesn't exist.
        </p>
        <button
          onClick={() => window.location.href = '/books'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            color: 'var(--shell-accent-fg)',
            border: '1px solid var(--shell-accent-fg)',
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          Back to Books
        </button>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '560px',
      margin: '0 auto',
      padding: '20px 0',
    }}>
      <BookForm
        book={book}
        categoryOptions={categories.map(c => ({ id: c.id, name: c.name }))}
        onClose={() => window.location.href = `/books/${book.id}`}
      />
    </div>
  );
}

export default App;
