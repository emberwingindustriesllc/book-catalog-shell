export function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--shell-border)',
      backgroundColor: 'var(--shell-surface)',
      padding: '10px 20px',
      fontSize: '0.75rem',
      color: 'var(--shell-fg-subtle)',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: 'var(--shell-max-width)', margin: '0 auto' }}>
        Book Catalog Shell · Data stored in browser localStorage · Built with React + TypeScript
      </div>
    </footer>
  );
}
