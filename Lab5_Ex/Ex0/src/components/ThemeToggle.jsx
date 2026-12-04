import { useAppDispatch } from '../context/AppProvider.jsx'

function ThemeToggle() {
  const dispatch = useAppDispatch()

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Toggle color theme"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      <span aria-hidden="true">◐</span>
      <span>Toggle theme</span>
    </button>
  )
}

export default ThemeToggle
