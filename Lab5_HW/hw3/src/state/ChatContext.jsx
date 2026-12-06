import { createContext, useContext, useReducer } from 'react';

const ChatStateContext = createContext(null);
const ChatDispatchContext = createContext(null);

const rooms = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    hashtag: '#JusticeForHimassTanVuu',
    category: 'COMMUNITY',
    icon: '\u2733',
    color: 'violet',
    description: 'A calm space for community discussion and updates.',
    unread: 0,
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'H\u1eb9n H\u00f2 Nh\u01b0ng Kh\u00f4ng Y\u00eau',
    hashtag: 'Khi\u00eam & H\u01b0\u01a1ng Giang',
    category: 'CONVERSATION',
    icon: '\u2661',
    color: 'rose',
    description: 'A little corner for stories, thoughts, and good company.',
    unread: 0,
  },
];

const initialState = {
  rooms,
  activeRoomId: rooms[0].id,
  drawerOpen: true,
};

function chatReducer(state, action) {
  switch (action.type) {
    case 'room/select':
      return { ...state, activeRoomId: action.roomId, drawerOpen: false };
    case 'drawer/toggle':
      return { ...state, drawerOpen: !state.drawerOpen };
    case 'drawer/close':
      return { ...state, drawerOpen: false };
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  return (
    <ChatStateContext.Provider value={state}>
      <ChatDispatchContext.Provider value={dispatch}>{children}</ChatDispatchContext.Provider>
    </ChatStateContext.Provider>
  );
}

export function useChatState() {
  const state = useContext(ChatStateContext);
  if (!state) throw new Error('useChatState must be used inside ChatProvider');
  return state;
}

export function useChatDispatch() {
  const dispatch = useContext(ChatDispatchContext);
  if (!dispatch) throw new Error('useChatDispatch must be used inside ChatProvider');
  return dispatch;
}
