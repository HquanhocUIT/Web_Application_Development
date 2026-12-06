import { createContext, useContext, useMemo, useReducer } from 'react';

const ChatStateContext = createContext(null);
const ChatDispatchContext = createContext(null);

const rooms = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    hashtag: '#JusticeForHimassTanVuu',
    category: 'COMMUNITY',
    icon: '✳',
    color: 'violet',
    description: 'A calm space for community discussion and updates.',
    unread: 2,
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hẹn Hò Nhưng Không Yêu',
    hashtag: 'Khiêm & Hương Giang',
    category: 'CONVERSATION',
    icon: '♡',
    color: 'rose',
    description: 'A little corner for stories, thoughts, and good company.',
    unread: 0,
  },
];

const demoMessages = {
  'community-appeal-hub': [
    { id: 'community-1', author: 'Mai Anh', initials: 'MA', color: 'peach', text: 'Mọi người nhớ giữ cuộc trò chuyện tử tế và cùng chia sẻ thông tin có nguồn nhé.', time: '10:42 AM', mine: false },
    { id: 'community-2', author: 'you', initials: 'Y', color: 'violet', text: 'Mình đã xem qua các cập nhật. Cảm ơn mọi người đã tổng hợp lại!', time: '10:45 AM', mine: true },
    { id: 'community-3', author: 'Minh Khoa', initials: 'MK', color: 'mint', text: 'Một góc nhỏ để cùng lắng nghe và trao đổi trong sự tôn trọng 🌱', time: '10:48 AM', mine: false },
  ],
  'hen-ho-nhung-khong-yeu': [
    { id: 'date-1', author: 'Hương Giang', initials: 'HG', color: 'rose', text: 'Nếu buổi hẹn đầu được chọn một nơi bất kỳ, bạn sẽ chọn đâu?', time: '09:18 AM', mine: false },
    { id: 'date-2', author: 'you', initials: 'Y', color: 'violet', text: 'Một quán cà phê yên tĩnh, có nắng và nhạc jazz nhẹ ☕', time: '09:22 AM', mine: true },
    { id: 'date-3', author: 'Khiêm', initials: 'KH', color: 'blue', text: 'Nghe như một khởi đầu rất ổn đó!', time: '09:25 AM', mine: false },
  ],
};

const initialState = {
  rooms,
  activeRoomId: rooms[0].id,
  messagesByRoom: demoMessages,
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
    case 'message/send': {
      const text = action.text.trim();
      if (!text) return state;
      const message = {
        id: crypto.randomUUID(),
        author: 'you',
        initials: 'Y',
        color: 'violet',
        text,
        time: new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date()),
        mine: true,
      };
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [state.activeRoomId]: [...(state.messagesByRoom[state.activeRoomId] ?? []), message],
        },
      };
    }
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const stateValue = useMemo(() => state, [state]);
  return (
    <ChatStateContext.Provider value={stateValue}>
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
