import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';

export function Shell() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: 'var(--shell-bg)',
    }}>
      <div style={{
        flex: 1,
        maxWidth: '960px',
        width: '100%',
        margin: '0 auto',
        padding: '20px 20px 0',
      }}>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
