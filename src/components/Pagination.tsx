import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types';
import * as store from '../store';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, total, pageSize, onPageChange }) => {
  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav aria-label="Table pagination" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: '12px',
      borderTop: '1px solid var(--shell-border)',
      fontSize: '0.875rem',
      color: 'var(--shell-fg-subtle)',
      marginTop: '8px',
    }}>
      <span style={{ flex: 1, textAlign: 'left' }}>
        Showing {(currentPage - 1) * pageSize + 1} – {Math.min(currentPage * pageSize, total)} of {total}
      </span>
      <div style={{ display: 'flex', gap: '4px' }}>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          style={{
            padding: '4px 10px',
            borderRadius: '4px',
            border: '1px solid var(--shell-border)',
            backgroundColor: 'var(--shell-surface)',
            color: 'var(--shell-fg)',
            fontSize: '0.8rem',
            cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
            opacity: currentPage <= 1 ? 0.5 : 1,
          }}
        >
          ← Prev
        </button>
        {pages.map(p => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === currentPage ? 'page' : undefined}
            style={{
              padding: '4px 8px',
              borderRadius: '4px',
              border: '1px solid var(--shell-border)',
              backgroundColor: p === currentPage ? 'var(--shell-accent-bg)' : 'var(--shell-surface)',
              color: p === currentPage ? 'var(--shell-accent-fg)' : 'var(--shell-fg)',
              fontSize: '0.8rem',
              minWidth: '32px',
              cursor: 'pointer',
            }}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          style={{
            padding: '4px 10px',
            borderRadius: '4px',
            border: '1px solid var(--shell-border)',
            backgroundColor: 'var(--shell-surface)',
            color: 'var(--shell-fg)',
            fontSize: '0.8rem',
            cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
            opacity: currentPage >= totalPages ? 0.5 : 1,
          }}
        >
          Next →
        </button>
      </div>
    </nav>
  );
}

interface Props {
  books: Book[];
  query?: string;
  categoryFilter?: string | null;
}

export function BooksTable({ books, query, categoryFilter }: Props) {
  const [sortField, setSortField] = useState<keyof Book>('sku');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 15;

  const sorted = useMemo(() => {
    return store.sortBooks(books, sortField, sortDirection);
  }, [books, sortField, sortDirection]);

  const pagination = useMemo(() => {
    return store.paginate(sorted, currentPage, pageSize);
  }, [sorted, currentPage, pageSize]);

  const handleSort = (field: keyof Book) => {
    if (sortField === field) {
      setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const sortIndicator = (field: keyof Book) => {
    if (sortField !== field) return '↕';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  const categoryOptions = useMemo(() => {
    const cats = store.listCategories();
    return cats.map(c => ({ id: c.id, name: c.name }));
  }, []);

  const categoryFilterValue = categoryFilter || '';

  const stockStatus = (stock: number): { label: string; className: string } => {
    if (stock === 0) return { label: 'Out of stock', className: 'stock-out' };
    if (stock < 10) return { label: 'Low stock', className: 'stock-low' };
    if (stock < 50) return { label: 'In stock', className: 'stock-ok' };
    return { label: 'Well stocked', className: 'stock-good' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Filter controls */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
      }}>
        {/* Text search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            placeholder="Filter by title, author, or SKU..."
            value={query || ''}
            onChange={e => {
              // Navigate with query param
              const q = e.target.value;
              window.location.href = `/books${q ? `?q=${encodeURIComponent(q)}` : ''}`;
            }}
            style={{
              padding: '7px 12px 7px 34px',
              borderRadius: '6px',
              border: '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-surface)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              width: '100%',
              outline: 'none',
            }}
          />
        </div>

        {/* Category filter */}
        <select
          value={categoryFilterValue}
          onChange={e => {
            const val = e.target.value;
            window.location.href = `/books${val ? `?category=${encodeURIComponent(val)}` : ''}`;
          }}
          style={{
            padding: '7px 12px',
            borderRadius: '6px',
            border: '1px solid var(--shell-border)',
            backgroundColor: 'var(--shell-surface)',
            color: 'var(--shell-fg)',
            fontSize: '0.875rem',
            outline: 'none',
            minWidth: '160px',
          }}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categoryOptions.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>

        {/* Add Book */}
        <Link
          to="/books/new"
          aria-label="Add a new book"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            color: 'var(--shell-accent-fg)',
            fontWeight: '500',
            fontSize: '0.875rem',
            textDecoration: 'none',
            border: '1px solid var(--shell-accent-fg)',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Book
        </Link>
      </div>

      {/* Table */}
      <div style={{
        border: '1px solid var(--shell-border)',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--shell-surface)',
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
        }} aria-label="Books list">
          <thead>
            <tr style={{ backgroundColor: 'var(--shell-bg-elevated)', borderBottom: '1px solid var(--shell-border)' }}>
              <th scope="col" style={{
                textAlign: 'left',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                userSelect: 'none',
                whiteSpace: 'nowrap',
              }}
              onClick={() => handleSort('sku')}
              aria-sort={sortField === 'sku' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              title="Sort by SKU"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  SKU <span style={{ color: 'var(--shell-fg-subtle)', fontSize: '0.75rem' }}>{sortIndicator('sku')}</span>
                </span>
              </th>
              <th scope="col" style={{
                textAlign: 'left',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                userSelect: 'none',
              }}
              onClick={() => handleSort('title')}
              aria-sort={sortField === 'title' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              title="Sort by title"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Title <span style={{ color: 'var(--shell-fg-subtle)', fontSize: '0.75rem' }}>{sortIndicator('title')}</span>
                </span>
              </th>
              <th scope="col" style={{
                textAlign: 'left',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                userSelect: 'none',
              }}
              onClick={() => handleSort('author')}
              aria-sort={sortField === 'author' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              title="Sort by author"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Author <span style={{ color: 'var(--shell-fg-subtle)', fontSize: '0.75rem' }}>{sortIndicator('author')}</span>
                </span>
              </th>
              <th scope="col" style={{
                textAlign: 'right',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                userSelect: 'none',
              }}
              onClick={() => handleSort('price')}
              aria-sort={sortField === 'price' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              title="Sort by price"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                  Price <span style={{ color: 'var(--shell-fg-subtle)', fontSize: '0.75rem' }}>{sortIndicator('price')}</span>
                </span>
              </th>
              <th scope="col" style={{
                textAlign: 'right',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                userSelect: 'none',
              }}
              onClick={() => handleSort('stock')}
              aria-sort={sortField === 'stock' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              title="Sort by stock"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                  Stock <span style={{ color: 'var(--shell-fg-subtle)', fontSize: '0.75rem' }}>{sortIndicator('stock')}</span>
                </span>
              </th>
              <th scope="col" style={{
                textAlign: 'left',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>
                Category
              </th>
              <th scope="col" style={{
                textAlign: 'right',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {pagination.items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: 'var(--shell-fg-subtle)',
                  fontSize: '0.875rem',
                }}>
                  No books found.{query ? ` Try a different search.` : ' Add your first book to get started.'}
                </td>
              </tr>
            ) : (
              pagination.items.map(book => {
                const status = stockStatus(book.stock);
                return (
                  <tr
                    key={book.id}
                    style={{
                      borderBottom: '1px solid var(--shell-border)',
                      backgroundColor: 'var(--shell-surface)',
                      transition: 'background-color 0.1s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--shell-surface-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--shell-surface)')}
                  >
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--shell-fg-subtle)' }}>
                      {book.sku}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <Link
                        to={`/books/${book.id}`}
                        style={{ color: 'var(--shell-fg)', textDecoration: 'none', fontWeight: '500' }}
                        onClick={e => e.stopPropagation()}
                      >
                        {book.title}
                      </Link>
                      <div style={{ fontSize: '0.75rem', color: 'var(--shell-fg-subtle)', marginTop: '2px' }}>
                        by {book.author}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--shell-fg-subtle)' }}>
                      {book.author}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: '500' }}>
                      ${book.price.toFixed(2)}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <span className={`stock-badge ${status.className}`}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                            <line x1="12" y1="22.08" x2="12" y2="12" />
                          </svg>
                          {book.stock}
                        </span>
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        backgroundColor: 'var(--shell-accent-bg)',
                        color: 'var(--shell-accent-fg)',
                        textTransform: 'capitalize',
                      }}>
                        {book.category ? store.getCategoryName(book.category) : '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                        <Link
                          to={`/books/${book.id}/edit`}
                          aria-label={`Edit ${book.title}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '28px',
                            height: '28px',
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: 'var(--shell-fg-subtle)',
                            border: '1px solid var(--shell-border)',
                            transition: 'all 0.15s',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = 'var(--shell-bg-elevated)';
                            e.currentTarget.style.color = 'var(--shell-fg)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--shell-fg-subtle)';
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </Link>
                        <button
                          aria-label={`Delete ${book.title}`}
                          onClick={e => {
                            e.stopPropagation();
                            if (window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
                              store.destroyBook(book.id);
                            }
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '28px',
                            height: '28px',
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: 'var(--shell-fg-subtle)',
                            border: '1px solid var(--shell-border)',
                            transition: 'all 0.15s',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.1)';
                            e.currentTarget.style.color = '#dc2626';
                            e.currentTarget.style.borderColor = '#dc2626';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--shell-fg-subtle)';
                            e.currentTarget.style.borderColor = 'var(--shell-border)';
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        pageSize={pagination.pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
