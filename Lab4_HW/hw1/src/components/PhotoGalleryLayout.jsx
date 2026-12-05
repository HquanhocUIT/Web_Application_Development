import { Link, Outlet } from 'react-router';

export default function PhotoGalleryLayout() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <Link className="wordmark" to="/" aria-label="Still Gallery home">
          <span className="wordmark-mark" aria-hidden="true">
            s.
          </span>
          <span>still</span>
        </Link>
        <p className="header-note">A collection of moments</p>
        <a className="header-link" href="#gallery">
          Explore gallery <span aria-hidden="true">↘</span>
        </a>
      </header>

      <Outlet />

      <footer className="site-footer">
        <p>Still Gallery</p>
        <p>Collected with a little attention.</p>
      </footer>
    </div>
  );
}
