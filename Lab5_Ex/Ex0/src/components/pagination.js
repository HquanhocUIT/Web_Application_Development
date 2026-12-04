export function derivePage(items, page, pageSize = 6) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(Math.max(page, 1), totalPages)
  const startIdx = (currentPage - 1) * pageSize

  return {
    currentPage,
    totalPages,
    visibleItems: items.slice(startIdx, startIdx + pageSize),
  }
}
