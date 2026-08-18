import { Link, useParams, useNavigate } from 'react-router-dom';
import { useBooks } from '../hooks/useBooks';
import * as store from '../store';
import { ArrowLeft, Edit2, Trash2 } from 'lucide-react';

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const books = useBooks();
  const navigate = useNavigate();
  const book = books.find(b => b.id === id);

  if (!book) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        backgroundColor: 'var(--shell-surface)',
        border: '1px solid var(--shell-border)',
        borderRadius: '8px',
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
          The book you're looking for doesn't exist or has been deleted.
        </p>
        <Link
          to="/books"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            color: 'var(--shell-accent-fg)',
            textDecoration: 'none',
            fontWeight: '500',
            fontSize: '0.875rem',
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Books
        </Link>
      </div>
    );
  }

  const stockStatus = (stock: number) => {
    if (stock === 0) return { label: 'Out of stock', className: 'stock-out' };
    if (stock < 10) return { label: 'Low stock', className: 'stock-low' };
    if (stock < 50) return { label: 'In stock', className: 'stock-ok' };
    return { label: 'Well stocked', className: 'stock-good' };
  };

  const status = stockStatus(book.stock);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Back + Actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <Link
          to="/books"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--shell-fg-subtle)',
            textDecoration: 'none',
            fontSize: '0.875rem',
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Books
        </Link>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link
            to={`/books/${book.id}/edit`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              backgroundColor: 'var(--shell-surface)',
              color: 'var(--shell-fg)',
              textDecoration: 'none',
              border: '1px solid var(--shell-border)',
              fontSize: '0.875rem',
            }}
          >
            <Edit2 size={16} aria-hidden="true" />
            Edit
          </Link>
          <button
            aria-label={`Delete ${book.title}`}
            onClick={() => {
              if (window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
                store.destroyBook(book.id);
                navigate('/books');
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: '#dc2626',
              textDecoration: 'none',
              border: '1px solid #dc2626',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      {/* Detail card */}
      <div style={{
        backgroundColor: 'var(--shell-surface)',
        border: '1px solid var(--shell-border)',
        borderRadius: '8px',
        padding: '24px',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div>
            <div style={{
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              color: 'var(--shell-fg-subtle)',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              {book.sku}
            </div>
            <h1 style={{
              margin: '0 0 4px 0',
              fontSize: '1.5rem',
              fontWeight: '600',
              color: 'var(--shell-fg)',
              lineHeight: 1.2,
            }}>
              {book.title}
            </h1>
            <p style={{
              margin: '0',
              color: 'var(--shell-fg-subtle)',
              fontSize: '0.9rem',
            }}>
              by <span style={{ color: 'var(--shell-fg)' }}>{book.author}</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: 'var(--shell-fg)',
              marginBottom: '4px',
            }}>
              ${book.price.toFixed(2)}
            </div>
            <span className={`stock-badge ${status.className}`}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '0.8rem',
                fontWeight: '500',
                backgroundColor: 'var(--shell-accent-bg)',
                color: 'var(--shell-accent-fg)',
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
                {status.label} ({book.stock})
              </span>
            </span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid var(--shell-border)', marginBottom: '16px' }} />

        {/* Description */}
        {book.description ? (
          <p style={{
            margin: '0 0 12px 0',
            color: 'var(--shell-fg)',
            lineHeight: 1.6,
            fontSize: '0.9rem',
          }}>
            {book.description}
          </p>
        ) : (
          <p style={{
            margin: '0 0 12px 0',
            color: 'var(--shell-fg-subtle)',
            fontStyle: 'italic',
            fontSize: '0.875rem',
          }}>
            No description provided.
          </p>
        )}

        {/* Meta */}
        <div style={{
          paddingTop: '12px',
          borderTop: '1px solid var(--shell-border)',
          display: 'flex',
          gap: '20px',
          fontSize: '0.75rem',
          color: 'var(--shell-fg-subtle)',
        }}>
          <span>Created: {new Date(book.createdAt).toLocaleDateString()}</span>
          {book.updatedAt !== book.createdAt && (
            <span>Updated: {new Date(book.updatedAt).toLocaleDateString()}</span>
          )}
        </div>
      </div>
    </div>
  );
}
