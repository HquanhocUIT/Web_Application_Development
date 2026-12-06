import { useChatDispatch, useChatState } from '../state/ChatContext.jsx';

function RoomItem({ room, selected }) {
  const dispatch = useChatDispatch();
  return (
    <button
      className={`room-item ${selected ? 'is-selected' : ''}`}
      type="button"
      aria-pressed={selected}
      onClick={() => dispatch({ type: 'room/select', roomId: room.id })}
    >
      <span className={`room-icon ${room.color}`} aria-hidden="true">{room.icon}</span>
      <span className="room-copy">
        <span className="room-name">{room.name}</span>
        <span className="room-subtitle">{room.hashtag}</span>
      </span>
      {room.unread > 0 && <span className="unread-count" aria-label={`${room.unread} unread messages`}>{room.unread}</span>}
    </button>
  );
}

export default function RoomSidebar() {
  const { rooms, activeRoomId, drawerOpen } = useChatState();
  return (
    <aside className={`rooms-drawer ${drawerOpen ? 'is-open' : ''}`} aria-label="Chat rooms" id="rooms-drawer">
      <div className="drawer-heading">
        <div>
          <p className="eyebrow">YOUR SPACES</p>
          <h2>Rooms <span className="room-total">02</span></h2>
        </div>
        <span className="online-dot" role="img" aria-label="2 rooms available" />
      </div>
      <div className="room-list" role="group" aria-label="Choose a room">
        {rooms.map((room) => <RoomItem key={room.id} room={room} selected={room.id === activeRoomId} />)}
      </div>
      <div className="drawer-footer">
        <div className="profile-avatar" aria-hidden="true">Y</div>
        <div className="profile-copy"><strong>Your profile</strong><span>Local preview</span></div>
        <span className="profile-menu" aria-hidden="true">•••</span>
      </div>
    </aside>
  );
}
