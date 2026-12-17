import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cacheFirebaseIdToken, firebaseConfigured, listenForIdTokenChange, loginWithGoogle, logoutUser } from '../lib/firebase.js';

const AuthStateContext = createContext(null);
const AuthDispatchContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, status: firebaseConfigured ? 'loading' : 'unconfigured', error: '' });

  useEffect(() => {
    if (!firebaseConfigured) return undefined;
    let active = true;
    let tokenGeneration = 0;
    const unsubscribe = listenForIdTokenChange(async (user) => {
      const generation = ++tokenGeneration;
      if (!user) cacheFirebaseIdToken('');
      try {
        const token = user ? await user.getIdToken() : '';
        if (!active || generation !== tokenGeneration) return;
        cacheFirebaseIdToken(token);
        setState({ user, status: 'ready', error: '' });
      } catch (error) {
        if (active && generation === tokenGeneration) setState({ user: null, status: 'ready', error: error.message || 'Could not obtain a Firebase ID token.' });
      }
    }, () => {
      if (active) setState({ user: null, status: 'error', error: 'Sign-in could not load. Please reload the page to try again.' });
    });
    return () => {
      active = false;
      cacheFirebaseIdToken('');
      unsubscribe();
    };
  }, []);

  const actions = useMemo(() => ({
    login: async () => {
      try {
        await loginWithGoogle();
        setState((current) => ({ ...current, error: '' }));
      } catch (error) {
        setState((current) => ({ ...current, error: error.message || 'Google sign-in failed.' }));
        throw error;
      }
    },
    logout: async () => {
      try {
        await logoutUser();
        setState((current) => ({ ...current, error: '' }));
      } catch (error) {
        setState((current) => ({ ...current, error: error.message || 'Sign-out failed.' }));
        throw error;
      }
    },
  }), []);

  return (
    <AuthStateContext.Provider value={state}>
      <AuthDispatchContext.Provider value={actions}>{children}</AuthDispatchContext.Provider>
    </AuthStateContext.Provider>
  );
}

export function useAuthState() {
  const value = useContext(AuthStateContext);
  if (!value) throw new Error('useAuthState must be used inside AuthProvider');
  return value;
}

export function useAuthDispatch() {
  const value = useContext(AuthDispatchContext);
  if (!value) throw new Error('useAuthDispatch must be used inside AuthProvider');
  return value;
}
