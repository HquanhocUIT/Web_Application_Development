import { photos } from '../data/photos.js';
import '../styles/photo-gallery.css';

function PhotoCard({ photo, priority = false }) {
  return (
    <article className="photo-card">
      <div className="photo-card-image-wrap">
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
      </div>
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
        <div className="gallery-grid">
          {photos.map((photo, index) => (
            <PhotoCard key={photo.id} photo={photo} priority={index === 0} />
          ))}
        </div>
      </section>
    </main>
  );
}
