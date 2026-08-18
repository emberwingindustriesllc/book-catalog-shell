import type { PaginationMeta } from '../types';

const buttonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '5px 10px',
  border: '1px solid var(--shell-border)',
  borderRadius: '4px',
  backgroundColor: 'var(--shell-surface)',
  color: 'var(--shell-fg)',
  fontSize: '0.8rem',
  cursor: 'pointer',
  transition: 'all 0.15s',
};

interface Props {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function PaginationBar({ meta, onPageChange }: Props) {
  const pages: number[] = [];
  for (let i = 1; i <= meta.totalPages; i++) {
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
    }}>
      <span style={{ color: 'var(--shell-fg-subtle)' }}>
        Showing {(meta.page - 1) * meta.pageSize + 1}–
        {Math.min(meta.page * meta.pageSize, meta.total)} of {meta.total}
      </span>
      <div style={{ display: 'flex', gap: '4px' }}>
        <button
          onClick={() => onPageChange(meta.page - 1)}
          disabled={meta.page <= 1}
          aria-label="Previous page"
          style={buttonStyle}
        >
          ‹ Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === meta.page ? 'page' : undefined}
            aria-label={`Page ${p}`}
            style={{
              ...buttonStyle,
              fontWeight: p === meta.page ? 'bold' : 'normal',
              backgroundColor: p === meta.page ? 'var(--shell-accent-bg)' : 'transparent',
              color: p === meta.page ? 'var(--shell-accent-fg)' : 'var(--shell-fg)',
              minWidth: '32px',
            }}
          >
            {p}
          </button>
        ))}
        <button
          onClick={() => onPageChange(meta.page + 1)}
          disabled={meta.page >= meta.totalPages}
          aria-label="Next page"
          style={buttonStyle}
        >
          Next ›
        </button>
      </div>
    </nav>
  );
}
