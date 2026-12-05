import { useReducer } from 'react';

export const RELATIONSHIP_STATES = Object.freeze({
  FRIENDS: 'FRIENDS',
  DATING_NO_LOVE: 'DATING_NO_LOVE',
  OFFICIAL_LOVE: 'OFFICIAL_LOVE',
  GHOSTED_EXIT: 'GHOSTED_EXIT',
});

const STATE_DETAILS = {
  FRIENDS: {
    name: 'Bạn bè',
    title: 'Mọi chuyện bắt đầu từ tình bạn',
    description: 'Hai người đang là bạn. Một lời rủ đi chơi có thể mở ra chương tiếp theo.',
    tone: 'friends',
  },
  DATING_NO_LOVE: {
    name: 'Hẹn hò nhưng chưa yêu',
    title: 'Có hẹn hò, chưa có lời hứa',
    description: 'Hai người đang tìm hiểu nhau, nhưng chưa gọi tên mối quan hệ.',
    tone: 'situationship',
  },
  OFFICIAL_LOVE: {
    name: 'Chính thức yêu',
    title: 'Hai người đã chọn nhau',
    description: 'Mối quan hệ đã được xác nhận. Cùng nhau xây dựng sự tin tưởng và quan tâm.',
    tone: 'official',
  },
  GHOSTED_EXIT: {
    name: 'Đã rời đi trong im lặng',
    title: 'Không có lời hồi đáp',
    description: 'Cuộc trò chuyện đã dừng lại. Bạn có thể khép lại tình huống này và bắt đầu lại.',
    tone: 'ghosted',
  },
};

const TRANSITIONS = {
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
};

const STATE_ORDER = Object.values(RELATIONSHIP_STATES);

export function relationshipStateReducer(state, event) {
  if (event.type === 'RESET') return RELATIONSHIP_STATES.FRIENDS;

  const transition = TRANSITIONS[state]?.find((item) => item.event === event.type);
  return transition?.to ?? state;
}

export default function SituationshipAnalyzer() {
  const [state, dispatch] = useReducer(relationshipStateReducer, RELATIONSHIP_STATES.FRIENDS);
  const details = STATE_DETAILS[state];
  const actions = TRANSITIONS[state];

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Chuyện Chưa Đặt Tên — trang chủ">
          <span className="wordmark-icon" aria-hidden="true">♡</span>
          <span>chuyện <em>chưa đặt tên</em></span>
        </a>
        <span className="header-note">MỘT BẢN PHÂN TÍCH VUI VẺ</span>
      </header>

      <main className="main-content">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow"><span className="eyebrow-dot" /> BẢN ĐỒ MỐI QUAN HỆ</p>
          <h1 id="page-title">Mình đang là<br /><span>gì của nhau?</span></h1>
          <p className="intro-copy">Một hành trình nhỏ qua những trạng thái quen mà khó gọi tên. Chọn điều xảy ra tiếp theo để xem câu chuyện đổi hướng thế nào.</p>
        </section>

        <section className="analyzer" aria-label="Trình phân tích trạng thái mối quan hệ">
          <div className="state-column">
            <div className="state-topline">
              <p className="eyebrow">TRẠNG THÁI HIỆN TẠI</p>
              <span className="state-count">{String(STATE_ORDER.indexOf(state) + 1).padStart(2, '0')} / 04</span>
            </div>

            <div className={`state-card tone-${details.tone}`} aria-live="polite" aria-atomic="true">
              <span className="state-orbit" aria-hidden="true">♡</span>
              <p className="state-name">{details.name}</p>
              <h2>{details.title}</h2>
              <p className="state-description">{details.description}</p>
              <span className="state-code">{state.replaceAll('_', ' ')}</span>
            </div>

            <ol className="state-list" aria-label="Bốn trạng thái">
              {STATE_ORDER.map((stateName, index) => (
                <li className={stateName === state ? 'is-current' : ''} key={stateName} aria-current={stateName === state ? 'step' : undefined}>
                  <span className="state-step-number">0{index + 1}</span>
                  <span>{STATE_DETAILS[stateName].name}</span>
                  {stateName === state && <span className="current-label">HIỆN TẠI</span>}
                </li>
              ))}
            </ol>
          </div>

          <aside className="action-panel" aria-labelledby="action-title">
            <p className="eyebrow">LỰA CHỌN CỦA BẠN</p>
            <h2 id="action-title">Điều gì xảy ra tiếp theo?</h2>
            <p className="action-hint">Mỗi lựa chọn sẽ chuyển câu chuyện sang một trạng thái hợp lệ.</p>

            <div className="action-list" aria-live="polite">
              {actions.length > 0 ? actions.map((action, index) => (
                <button
                  className={`action-button${index === 0 ? ' action-primary' : ''}`}
                  key={action.event}
                  type="button"
                  onClick={() => dispatch({ type: action.event })}
                >
                  <span>{action.label}</span>
                  <span className="action-arrow" aria-hidden="true">↗</span>
                </button>
              )) : (
                <p className="terminal-note">Câu chuyện này đã khép lại. Bạn có thể bắt đầu một tình huống mới.</p>
              )}
            </div>

            {state === RELATIONSHIP_STATES.GHOSTED_EXIT && (
              <button className="reset-button" type="button" onClick={() => dispatch({ type: 'RESET' })}>
                Bắt đầu tình huống mới
              </button>
            )}

            <p className="privacy-note"><span aria-hidden="true">✳</span> Đây chỉ là mô phỏng vui, không phải lời khuyên tình cảm.</p>
          </aside>
        </section>

        <footer className="page-footer">
          <span>CHUYỆN CHƯA ĐẶT TÊN</span>
          <span>Mỗi mối quan hệ có nhịp điệu riêng.</span>
        </footer>
      </main>
    </div>
  );
}
