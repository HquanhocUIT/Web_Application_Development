import { createContext, useContext, useEffect, useReducer } from 'react'
import { appReducer, initialAppState } from '../state/appReducer.js'
import { syncDocumentTheme } from './themeSync.js'

export const AppStateContext = createContext(null)
export const AppDispatchContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState)

  useEffect(() => {
    syncDocumentTheme(state.theme)
  }, [state.theme])

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const state = useContext(AppStateContext)

  if (state === null) {
    throw new Error('useAppState must be used within an AppProvider')
  }

  return state
}

export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext)

  if (dispatch === null) {
    throw new Error('useAppDispatch must be used within an AppProvider')
  }

  return dispatch
}
