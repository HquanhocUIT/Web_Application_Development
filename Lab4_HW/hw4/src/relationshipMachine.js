export const RELATIONSHIP_STATES = Object.freeze({
  FRIENDS: 'FRIENDS',
  DATING_NO_LOVE: 'DATING_NO_LOVE',
  OFFICIAL_LOVE: 'OFFICIAL_LOVE',
  GHOSTED_EXIT: 'GHOSTED_EXIT',
});

export const RELATIONSHIP_TRANSITIONS = Object.freeze({
  [RELATIONSHIP_STATES.FRIENDS]: [
    { event: 'START_DATING', to: RELATIONSHIP_STATES.DATING_NO_LOVE, label: 'Bắt đầu tìm hiểu', note: 'Hai người bắt đầu hẹn hò, vẫn chưa xác nhận tình yêu.' },
  ],
  [RELATIONSHIP_STATES.DATING_NO_LOVE]: [
    { event: 'BECOME_OFFICIAL', to: RELATIONSHIP_STATES.OFFICIAL_LOVE, label: 'Chính thức yêu nhau', note: 'Cả hai cùng xác nhận mối quan hệ.' },
    { event: 'RETURN_TO_FRIENDS', to: RELATIONSHIP_STATES.FRIENDS, label: 'Dừng hẹn hò, làm bạn', note: 'Hai người chọn quay lại tình bạn.' },
    { event: 'GHOST', to: RELATIONSHIP_STATES.GHOSTED_EXIT, label: 'Ngừng hồi đáp', note: 'Tình huống kết thúc mà không có lời giải thích.' },
  ],
  [RELATIONSHIP_STATES.OFFICIAL_LOVE]: [
    { event: 'BREAK_UP', to: RELATIONSHIP_STATES.FRIENDS, label: 'Kết thúc mối quan hệ', note: 'Mối quan hệ đã kết thúc.' },
    { event: 'GHOST', to: RELATIONSHIP_STATES.GHOSTED_EXIT, label: 'Ngừng hồi đáp', note: 'Tình huống kết thúc mà không có lời giải thích.' },
  ],
  [RELATIONSHIP_STATES.GHOSTED_EXIT]: [],
});

export function relationshipStateReducer(state, event) {
  if (event.type === 'RESET') return RELATIONSHIP_STATES.FRIENDS;

  const transition = RELATIONSHIP_TRANSITIONS[state]?.find((item) => item.event === event.type);
  return transition?.to ?? state;
}
