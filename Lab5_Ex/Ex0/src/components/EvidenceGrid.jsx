import { useState } from 'react'
import EvidenceCard from './EvidenceCard.jsx'
import { derivePage } from './pagination.js'

function EvidenceGrid({ clips, pageSize = 6 }) {
  const [page, setPage] = useState(1)
  const { currentPage, totalPages, visibleItems } = derivePage(clips, page, pageSize)
  const firstItem = clips.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const lastItem = Math.min(currentPage * pageSize, clips.length)

  function goToPage(nextPage) {
    setPage(Math.min(Math.max(nextPage, 1), totalPages))
  }

  return (
    <>
      <ul className="evidence-grid" aria-label="Evidence clips">
        {visibleItems.map((clip, index) => (
          <EvidenceCard key={clip._id} clip={clip} position={firstItem + index} />
        ))}
      </ul>
      <nav className="pagination" aria-label="Evidence pages">
        <p className="pagination-status" aria-live="polite">
          {clips.length === 0 ? 'No clips' : `Showing ${firstItem}–${lastItem} of ${clips.length}`}
        </p>
        <div className="pagination-controls">
          <button
            className="pagination-button"
            type="button"
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            Previous
          </button>
          <span className="page-count" aria-label={`Page ${currentPage} of ${totalPages}`}>
            {currentPage} / {totalPages}
          </span>
          <button
            className="pagination-button"
            type="button"
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </nav>
    </>
  )
}

export default EvidenceGrid
