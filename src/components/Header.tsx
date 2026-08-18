import { NavLink, useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useBooks } from '../hooks/useBooks';

export function Header() {
  const books = useBooks();
  const navigate = useNavigate();
  const totalBooks = books.length;

  return (
    <header style={{
      borderBottom: '1px solid var(--shell-border)',
      backgroundColor: 'var(--shell-surface)',
      padding: '12px 20px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: 'var(--shell-max-width)',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--shell-accent-fg)',
            fontWeight: '700', fontSize: '1rem',
          }}>
            BC
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{
              fontSize: '0.8rem', fontWeight: '600',
              color: 'var(--shell-fg-subtle)',
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Book Catalog Shell
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--shell-fg-subtle)' }}>
              {totalBooks} book{totalBooks !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        <div style={{ position: 'relative', flex: '1', maxWidth: '400px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute', left: '10px', top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--shell-fg-subtle)', pointerEvents: 'none',
            }}
            aria-hidden="true"
          />
          <form onSubmit={e => {
            e.preventDefault();
            const form = e.currentTarget as HTMLFormElement;
            const input = form.querySelector('input') as HTMLInputElement;
            const q = input?.value.trim();
            if (q) {
              navigate(`/books?q=${encodeURIComponent(q)}`, { replace: true });
            }
          }} style={{ position: 'relative' }}>
            <input
              type="search" name="q"
              placeholder="Search by title, author, SKU…"
              defaultValue={''}
              aria-label="Search books"
              style={{
                width: '100%', padding: '7px 12px 7px 34px',
                borderRadius: '6px', border: '1px solid var(--shell-border)',
                backgroundColor: 'var(--shell-bg)', color: 'var(--shell-fg)',
                fontSize: '0.875rem', outline: 'none',
              }}
            />
          </form>
        </div>
        <NavLink
          to="/books/new"
          aria-label="Add a new book"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '7px 14px', borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            color: 'var(--shell-accent-fg)',
            fontWeight: '500', fontSize: '0.875rem',
            textDecoration: 'none',
            border: '1px solid var(--shell-accent-fg)',
            flexShrink: 0,
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Add Book
        </NavLink>
      </div>
    </header>
  );
}
