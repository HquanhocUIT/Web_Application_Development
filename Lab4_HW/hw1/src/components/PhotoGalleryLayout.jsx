import { useEffect, useRef } from 'react';
import {
  Link,
  Outlet,
  useSearchParams,
} from 'react-router';
import { photos } from '../data/photos.js';
import '../styles/photo-lightbox.css';

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const photoIdValues = searchParams.getAll('photoId');
  const activePhoto =
    photoIdValues.length === 1
      ? photos.find((photo) => photo.id === photoIdValues[0]) ?? null
      : null;

  const categoryValues = searchParams.getAll('category');
  const categorySlugs = new Set(photos.map((photo) => photo.category.toLowerCase()));
  const requestedCategory = categoryValues.length === 1 ? categoryValues[0] : null;
  const selectedCategory = categorySlugs.has(requestedCategory)
    ? requestedCategory
    : 'all';
  const dialogPhotos =
    selectedCategory === 'all'
      ? photos
      : photos.filter((photo) => photo.category.toLowerCase() === selectedCategory);
  const navigationPhotos = dialogPhotos.some(({ id }) => id === activePhoto?.id)
    ? dialogPhotos
    : photos;
  const activePhotoIndex = navigationPhotos.findIndex(
    ({ id }) => id === activePhoto?.id,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activePhoto && !dialog.open) {
      dialog.showModal();
      dialog.querySelector('[data-dialog-close]')?.focus();
    } else if (!activePhoto && dialog.open) {
      dialog.close();
    }
  }, [activePhoto]);

  function updateParams(update, options = {}) {
    const nextParams = new URLSearchParams(searchParams);
    update(nextParams);
    setSearchParams(nextParams, { preventScrollReset: true, ...options });
  }

  function openPhoto(photoId, trigger) {
    returnFocusRef.current = trigger;
    updateParams((params) => params.set('photoId', photoId));
  }

  function removePhotoFromUrl() {
    if (searchParams.has('photoId')) {
      updateParams((params) => params.delete('photoId'), { replace: true });
    }
  }

  function handleDialogClose() {
    removePhotoFromUrl();

    const opener = returnFocusRef.current;
    const fallback = document.getElementById('gallery-title');
    window.requestAnimationFrame(() => {
      (opener?.isConnected ? opener : fallback)?.focus();
      returnFocusRef.current = null;
    });
  }

  function showAdjacentPhoto(direction) {
    if (!navigationPhotos.length) return;
    const nextIndex =
      (activePhotoIndex + direction + navigationPhotos.length) %
      navigationPhotos.length;
    updateParams(
      (params) => params.set('photoId', navigationPhotos[nextIndex].id),
      { replace: true },
    );
  }

  function handleDialogKeyDown(event) {
    const dialog = dialogRef.current;

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showAdjacentPhoto(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showAdjacentPhoto(1);
    } else if (event.key === 'Tab') {
      const focusableElements = dialog.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === firstElement || document.activeElement === dialog)
      ) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    }
  }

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

      <Outlet context={{ openPhoto }} />

      <dialog
        ref={dialogRef}
        className="photo-lightbox"
        aria-modal="true"
        aria-labelledby="lightbox-title"
        aria-describedby="lightbox-location"
        onClose={handleDialogClose}
        onKeyDown={handleDialogKeyDown}
      >
        {activePhoto && (
          <div className="lightbox-content">
            <div className="lightbox-toolbar">
              <p className="lightbox-counter" aria-live="polite">
                {String(activePhotoIndex + 1).padStart(2, '0')} /{' '}
                {String(navigationPhotos.length).padStart(2, '0')}
              </p>
              <button
                className="lightbox-close"
                type="button"
                aria-label="Close photo viewer"
                data-dialog-close
                onClick={() => dialogRef.current?.close()}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className="lightbox-image-frame">
              <button
                className="lightbox-navigation lightbox-previous"
                type="button"
                aria-label={`Previous photo: ${navigationPhotos[(activePhotoIndex - 1 + navigationPhotos.length) % navigationPhotos.length]?.title ?? ''}`}
                onClick={() => showAdjacentPhoto(-1)}
              >
                <span aria-hidden="true">←</span>
              </button>
              <img
                className="lightbox-image"
                src={activePhoto.src}
                alt={activePhoto.alt}
                width="512"
                height="512"
                decoding="async"
              />
              <button
                className="lightbox-navigation lightbox-next"
                type="button"
                aria-label={`Next photo: ${navigationPhotos[(activePhotoIndex + 1) % navigationPhotos.length]?.title ?? ''}`}
                onClick={() => showAdjacentPhoto(1)}
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="lightbox-caption">
              <div>
                <p className="lightbox-category">{activePhoto.category}</p>
                <h2 id="lightbox-title">{activePhoto.title}</h2>
                <p id="lightbox-location">{activePhoto.location}</p>
              </div>
              <p className="lightbox-keyboard-hint">
                Use ← → to browse <span aria-hidden="true">·</span> Esc to close
              </p>
            </div>
          </div>
        )}
      </dialog>

      <footer className="site-footer">
        <p>Still Gallery</p>
        <p>Collected with a little attention.</p>
      </footer>
    </div>
  );
}
