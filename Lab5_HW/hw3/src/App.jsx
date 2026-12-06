import { useChatDispatch, useChatState } from './state/ChatContext.jsx';
import RoomSidebar from './components/RoomSidebar.jsx';
import ChatRoom from './components/ChatRoom.jsx';

export default function App() {
  const { drawerOpen } = useChatState();
  const dispatch = useChatDispatch();
  return (
    <main className="app-shell">
      <header className="app-topbar">
        <a className="brand" href="#home" aria-label="Common Room home">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>common<span className="brand-light">room</span></span>
        </a>
        <div className="topbar-center"><span className="topbar-caption">A GOOD PLACE TO TALK</span><span className="topbar-sparkle" aria-hidden="true">✳</span></div>
        <button
          className="invite-button"
          type="button"
          aria-controls="rooms-drawer"
          aria-expanded={drawerOpen}
          onClick={() => dispatch({ type: 'drawer/toggle' })}
        >
          <span aria-hidden="true">{'\uFF0B'}</span> <span>{drawerOpen ? 'Close rooms' : 'Browse rooms'}</span>
        </button>
      </header>
      <div className="chat-frame">
        <RoomSidebar />
        {drawerOpen && <button className="drawer-backdrop" type="button" aria-label="Close room list" onClick={() => dispatch({ type: 'drawer/close' })} />}
        <ChatRoom />
      </div>
      <footer className="app-footer"><span>COMMON ROOM</span><span>LIVE EVENTS REQUIRE MONGODB + PUSHER CONFIGURATION</span></footer>
    </main>
  );
}
