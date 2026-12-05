export const RESPONSE_STATUS = Object.freeze({
  IDLE: 'idle',
  WAITING: 'waiting',
  IGNORED: 'ignored',
  CANCELLED: 'cancelled',
});

export const INITIAL_RESPONSE_STATE = Object.freeze({
  status: RESPONSE_STATUS.IDLE,
  pending: null,
  message: '',
});

export function responseReducer(state, action) {
  if (action.type === 'SEND' && typeof action.text === 'string' && action.text.trim()) {
    return {
      status: RESPONSE_STATUS.WAITING,
      pending: Object.freeze({ id: action.id, sentAt: action.sentAt, text: action.text.trim() }),
      message: '',
    };
  }

  if (action.type === 'TIMEOUT' && state.pending?.id === action.id) {
    return {
      status: RESPONSE_STATUS.IGNORED,
      pending: null,
      message: 'Red flag: đã 5 giây mà chưa có phản hồi. Hãy chú ý đến ranh giới và nhu cầu của mình.',
    };
  }

  if (action.type === 'CANCEL' && state.pending) {
    return {
      status: RESPONSE_STATUS.CANCELLED,
      pending: null,
      message: action.reason ?? 'Đã hủy chờ phản hồi vì kịch bản thay đổi.',
    };
  }

  return state;
}
