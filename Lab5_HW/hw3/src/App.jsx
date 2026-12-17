import React, { useState } from 'react';
import { useChatDispatch, useChatState } from './state/ChatContext.jsx';
import RoomSidebar from './components/RoomSidebar.jsx';
import ChatRoom from './components/ChatRoom.jsx';
import { useAuthDispatch, useAuthState } from './state/AuthContext.jsx';

export default function App() {
  const { drawerOpen } = useChatState();
  const dispatch = useChatDispatch();
  const { user, status: authStatus, error: authError } = useAuthState();
  const { login, logout } = useAuthDispatch();
  const [authBusy, setAuthBusy] = useState(false);

  async function handleAuthAction() {
    setAuthBusy(true);
    try {
      if (user) await logout();
      else await login();
    } catch {
      // The provider error is rendered from AuthContext.
    } finally {
      setAuthBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="app-topbar">
        <a className="brand" href="#home">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>common<span className="brand-light">room</span></span>
        </a>
        <div className="topbar-center"><span className="topbar-caption">A GOOD PLACE TO TALK</span><span className="topbar-sparkle" aria-hidden="true">✳</span></div>
        <div className="topbar-actions">
          <button className="auth-button" type="button" onClick={handleAuthAction} disabled={authBusy || authStatus === 'loading' || authStatus === 'unconfigured' || authStatus === 'error'}>
            {authBusy ? 'Please wait' : user ? `Sign out ${user.displayName || user.email || ''}` : 'Continue with Google'}
          </button>
          <button
            className="invite-button"
            type="button"
            aria-controls="rooms-drawer"
            aria-expanded={drawerOpen}
            onClick={() => dispatch({ type: 'drawer/toggle' })}
          >
            <span aria-hidden="true">{'\uFF0B'}</span> <span>{drawerOpen ? 'Close rooms' : 'Browse rooms'}</span>
          </button>
        </div>
      </header>
      {authError && <p className="chat-error auth-error" role="alert">{authError}</p>}
      {authStatus === 'unconfigured' && <p className="chat-error auth-error" role="status">Google sign-in is currently unavailable. You can browse rooms; sending messages requires sign-in.</p>}
      <div className="chat-frame">
        <div className={`chat-content${drawerOpen ? ' drawer-expanded' : ''}`}>
          <RoomSidebar />
          {drawerOpen && <button className="drawer-backdrop" type="button" aria-label="Close room list" onClick={() => dispatch({ type: 'drawer/close' })} />}
          <ChatRoom />
        </div>
      </div>
      <footer className="app-footer"><span>COMMON ROOM</span><span>LIVE EVENTS REQUIRE MONGODB + PUSHER CONFIGURATION</span></footer>
    </main>
  );
}
