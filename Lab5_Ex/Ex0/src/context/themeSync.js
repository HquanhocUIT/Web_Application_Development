export function syncDocumentTheme(theme, root = document.documentElement) {
  root.dataset.theme = theme
}
