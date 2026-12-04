import { useAppDispatch, useAppState } from '../context/AppProvider.jsx'

const tabs = [
  { id: 'reels', label: 'Reels' },
  { id: 'saved', label: 'Saved' },
]

function TabNavigation() {
  const { activeTab } = useAppState()
  const dispatch = useAppDispatch()

  return (
    <nav className="tab-navigation" aria-label="Evidence views">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab-button${activeTab === tab.id ? ' is-active' : ''}`}
          type="button"
          aria-pressed={activeTab === tab.id}
          onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: tab.id })}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}

export default TabNavigation
