import { photos } from '../data/photos.js';
import { useSearchParams } from 'react-router';
import '../styles/photo-gallery.css';

const categoryOptions = [
  { label: 'All photos', value: 'all' },
  { label: 'Nature', value: 'nature' },
  { label: 'Architecture', value: 'architecture' },
  { label: 'Everyday', value: 'everyday' },
  { label: 'Travel', value: 'travel' },
];

function PhotoCard({ photo, priority = false, selected = false, onSelect }) {
  return (
    <article className={`photo-card${selected ? ' photo-card--selected' : ''}`}>
      <button
        className="photo-card-select"
        type="button"
        aria-label={`Select ${photo.title}`}
        aria-pressed={selected}
        onClick={() => onSelect(photo.id)}
      >
        <span className="photo-card-image-wrap">
          <img
            className="photo-card-image"
            src={photo.src}
            alt={photo.alt}
            width="512"
            height="512"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
          />
          <span className="photo-category">{photo.category}</span>
        </span>
      </button>
      <div className="photo-card-caption">
        <div>
          <h2>{photo.title}</h2>
          <p>{photo.location}</p>
        </div>
        <span className="photo-card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
    </article>
  );
}

export default function PhotoGallery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryValues = searchParams.getAll('category');
  const photoIdValues = searchParams.getAll('photoId');
  const validCategories = categoryOptions.map(({ value }) => value);

  const rawCategory = categoryValues.length === 1 ? categoryValues[0] : null;
  const categoryIsInvalid =
    categoryValues.length > 1 ||
    (rawCategory !== null && !validCategories.includes(rawCategory));
  const selectedCategory =
    rawCategory && validCategories.includes(rawCategory) ? rawCategory : 'all';

  const rawPhotoId = photoIdValues.length === 1 ? photoIdValues[0] : null;
  const selectedPhoto = rawPhotoId
    ? photos.find((photo) => photo.id === rawPhotoId) ?? null
    : null;
  const photoIdIsInvalid =
    photoIdValues.length > 1 || (rawPhotoId !== null && !selectedPhoto);

  const visiblePhotos =
    selectedCategory === 'all'
      ? photos
      : photos.filter(
          (photo) => photo.category.toLowerCase() === selectedCategory,
        );

  function updateParams(update) {
    const nextParams = new URLSearchParams(searchParams);
    update(nextParams);
    setSearchParams(nextParams, { preventScrollReset: true });
  }

  function handleCategoryChange(category) {
    updateParams((params) => {
      if (category === 'all') {
        params.delete('category');
      } else {
        params.set('category', category);
      }

      if (
        category !== 'all' &&
        selectedPhoto?.category.toLowerCase() !== category
      ) {
        params.delete('photoId');
      }
    });
  }

  function handlePhotoSelect(photoId) {
    updateParams((params) => {
      if (params.get('photoId') === photoId) {
        params.delete('photoId');
      } else {
        params.set('photoId', photoId);
      }
    });
  }

  return (
    <main id="main-content" className="gallery-page">
      <section className="gallery-intro" aria-labelledby="gallery-title">
        <p className="eyebrow"><span /> CURATED COLLECTION — 2026</p>
        <div className="intro-content">
          <h1 id="gallery-title">A little collection<br />of <em>moments.</em></h1>
          <p className="intro-description">
            Places, details, and everyday scenes worth taking a second look at.
          </p>
        </div>
        <div className="collection-meta">
          <span>Selected photographs</span>
          <span>01 — 06</span>
        </div>
      </section>

      <section id="gallery" className="gallery-section" aria-label="Photo collection">
        <nav className="category-filters" aria-label="Filter photos by category">
          {categoryOptions.map(({ label, value }) => (
            <button
              key={value}
              className="category-filter"
              type="button"
              aria-pressed={selectedCategory === value}
              onClick={() => handleCategoryChange(value)}
            >
              {label}
            </button>
          ))}
        </nav>

        {(categoryIsInvalid || photoIdIsInvalid) && (
          <p className="query-notice" role="status">
            {categoryIsInvalid && 'That category link is not recognized; showing all photos. '}
            {photoIdIsInvalid && 'That photo link is not recognized.'}
          </p>
        )}

        {selectedPhoto &&
          !visiblePhotos.some(({ id }) => id === selectedPhoto.id) && (
            <p className="query-notice" role="status">
              {selectedPhoto.title} is outside the selected category.
            </p>
          )}

        <p className="gallery-result-count" aria-live="polite">
          {visiblePhotos.length}{' '}
          {visiblePhotos.length === 1 ? 'photo' : 'photos'}
          {selectedCategory !== 'all' &&
            ` in ${categoryOptions.find(({ value }) => value === selectedCategory)?.label}`}
        </p>

        <div className="gallery-grid">
          {visiblePhotos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              priority={index === 0}
              selected={selectedPhoto?.id === photo.id}
              onSelect={handlePhotoSelect}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
