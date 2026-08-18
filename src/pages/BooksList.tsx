import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Book, Category } from '../types';
import * as store from '../store';
import { Pagination } from '../components/Pagination';
import { Edit2, Trash2, Eye } from 'lucide-react';

const PAGE_SIZE = 15;

type SortField = 'sku' | 'title' | 'author' | 'price' | 'stock';
type SortDirection = 'asc' | 'desc';

interface Props {
  initialQuery?: string;
  books: Book[];
  categories: Category[];
}

function stockStatus(stock: number) {
  if (stock === 0) return { label: 'Out of stock', className: 'stock-out' };
  if (stock < 10) return { label: 'Low stock', className: 'stock-low' };
  if (stock < 50) return { label: 'In stock', className: 'stock-ok' };
  return { label: 'Well stocked', className: 'stock-good' };
}

export function BooksList({ initialQuery, books, categories }: Props) {
  const [search, setSearch] = useState(initialQuery || '');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('sku');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);

  const result = useMemo(() => {
    let filtered: Book[];
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = books.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.sku.toLowerCase().includes(q) ||
        (b.category && b.category.toLowerCase().includes(q))
      );
    } else {
      filtered = [...books];
    }
    if (categoryFilter) {
      filtered = filtered.filter(b => b.category === categoryFilter);
    }
    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return { items: sorted.slice(start, start + PAGE_SIZE), total, page: safePage, pageSize: PAGE_SIZE, totalPages };
  }, [books, search, categoryFilter, sortField, sortDirection, page]);

  const handlePageChange = (newPage: number) => { setPage(newPage); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
    setPage(1);
  };
  const SortArrow = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span style={{ opacity: 0.3 }}>↕</span>;
    return sortDirection === 'asc' ? <span style={{ fontSize: '0.75rem' }}>↑</span> : <span style={{ fontSize: '0.75rem' }}>↓</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <input type="search" aria-label="Search books" placeholder="Search by title, author, SKU, or category…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ padding: '7px 12px 7px 34px', borderRadius: '6px', border: '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-surface)', color: 'var(--shell-fg)', fontSize: '0.875rem',
              outline: 'none', width: '100%' }} />
        </div>
        <select aria-label="Filter by category" value={categoryFilter || ''}
          onChange={e => { setCategoryFilter(e.target.value === '' ? null : e.target.value); setPage(1); }}
          style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid var(--shell-border)',
            backgroundColor: 'var(--shell-surface)', color: 'var(--shell-fg)', fontSize: '0.875rem',
            outline: 'none', minWidth: '160px' }}>
          <option value="">All categories</option>
          {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
        </select>
        <Link to="/books/new" aria-label="Add a new book"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 14px',
            borderRadius: '6px', backgroundColor: 'var(--shell-accent-bg)', color: 'var(--shell-accent-fg)',
            fontWeight: '500', fontSize: '0.875rem', textDecoration: 'none',
            border: '1px solid var(--shell-accent-fg)', whiteSpace: 'nowrap' }}>
          <Edit2 size={16} aria-hidden="true" /> Add Book
        </Link>
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--shell-fg-subtle)' }}>
        {result.total} book{result.total !== 1 ? 's' : ''} found{search ? ` for "${search}"` : ''}{categoryFilter ? ' in selected category' : ''}
      </div>
      <div style={{ border: '1px solid var(--shell-border)', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--shell-surface)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }} aria-label="Books">
          <thead>
            <tr style={{ backgroundColor: 'var(--shell-bg-elevated)', borderBottom: '1px solid var(--shell-border)' }}>
              {(['sku', 'title', 'author', 'price', 'stock'] as SortField[]).map(field => (
                <th key={field} scope="col" onClick={() => handleSort(field)}
                  style={{ textAlign: field === 'price' || field === 'stock' ? 'right' : 'left',
                    padding: '10px 12px', fontWeight: '600', color: 'var(--shell-fg-subtle)',
                    fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em',
                    cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                  aria-sort={sortField === field ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    {field.charAt(0).toUpperCase() + field.slice(1)} <SortArrow field={field} />
                  </span>
                </th>
              ))}
              <th scope="col" style={{ textAlign: 'left', padding: '10px 12px', fontWeight: '600',
                color: 'var(--shell-fg-subtle)', fontSize: '0.75rem', textTransform: 'uppercase',
                letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>Category</th>
              <th scope="col" style={{ textAlign: 'right', padding: '10px 12px', fontWeight: '600',
                color: 'var(--shell-fg-subtle)', fontSize: '0.75rem', textTransform: 'uppercase',
                letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {result.items.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px 20px',
                color: 'var(--shell-fg-subtle)', fontSize: '0.875rem' }}>
                No books found. <Link to="/books/new" style={{ color: 'var(--shell-accent-fg)', textDecoration: 'underline' }}>Add your first book</Link>
              </td></tr>
            ) : (
              result.items.map(book => {
                const status = stockStatus(book.stock);
                return (
                  <tr key={book.id} style={{ borderBottom: '1px solid var(--shell-border)', backgroundColor: 'var(--shell-surface)' }}>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--shell-fg-subtle)' }}>{book.sku}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <strong style={{ color: 'var(--shell-fg)' }}>{book.title}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--shell-fg-subtle)', marginTop: '2px' }}>by {book.author}</div>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--shell-fg-subtle)' }}>{book.author}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: '500' }}>${book.price.toFixed(2)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <span className={`stock-badge ${status.className}`}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
                          </svg>
                          {book.stock}
                        </span>
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '4px',
                        fontSize: '0.75rem', backgroundColor: 'var(--shell-accent-bg)',
                        color: 'var(--shell-accent-fg)' }}>
                        {book.category ? store.getCategoryName(book.category) : '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                        <Link to={`/books/${book.id}`} aria-label={`View ${book.title}`} title="View details"
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '4px', backgroundColor: 'transparent',
                            color: 'var(--shell-fg-subtle)', border: '1px solid var(--shell-border)',
                            textDecoration: 'none', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--shell-surface-hover)'; e.currentTarget.style.color = 'var(--shell-fg)'; }}
                          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--shell-fg-subtle)'; }}>
                          <Eye size={14} aria-hidden="true" />
                        </Link>
                        <Link to={`/books/${book.id}/edit`} aria-label={`Edit ${book.title}`} title="Edit"
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '4px', backgroundColor: 'transparent',
                            color: 'var(--shell-fg-subtle)', border: '1px solid var(--shell-border)',
                            textDecoration: 'none', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--shell-surface-hover)'; e.currentTarget.style.color = 'var(--shell-fg)'; }}
                          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--shell-fg-subtle)'; }}>
                          <Edit2 size={14} aria-hidden="true" />
                        </Link>
                        <button aria-label={`Delete ${book.title}`}
                          onClick={e => { e.stopPropagation(); if (window.confirm(`Delete "${book.title}"? This cannot be undone.`)) store.destroyBook(book.id); }}
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '4px', backgroundColor: 'transparent',
                            color: 'var(--shell-fg-subtle)', border: '1px solid var(--shell-border)',
                            cursor: 'pointer', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.1)'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#dc2626'; }}
                          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--shell-fg-subtle)'; e.currentTarget.style.borderColor = 'var(--shell-border)'; }}>
                          <Trash2 size={14} aria-hidden="true" />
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
      <Pagination currentPage={result.page} totalPages={result.totalPages} total={result.total}
        pageSize={result.pageSize} onPageChange={handlePageChange} />
    </div>
  );
}
