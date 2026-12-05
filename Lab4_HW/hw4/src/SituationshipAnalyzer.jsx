import { useEffect, useId, useReducer, useState } from 'react';
import {
  EFFORT_ACTORS,
  effortLogReducer,
  getEffortImbalance,
  SAMPLE_EFFORT_SIGNALS,
  summarizeEffort,
} from './effortReducer.js';
import { INITIAL_RESPONSE_STATE, RESPONSE_STATUS, responseReducer } from './responseReducer.js';
import { waitUntilDeadline } from './responseTimer.js';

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
  const [effortLog, dispatchEffort] = useReducer(effortLogReducer, SAMPLE_EFFORT_SIGNALS);
  const [response, dispatchResponse] = useReducer(responseReducer, INITIAL_RESPONSE_STATE);
  const [messageInput, setMessageInput] = useState('');
  const [activeViewpoint, setActiveViewpoint] = useState(EFFORT_ACTORS.EM);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const messageInputId = useId();
  const details = STATE_DETAILS[state];
  const actions = TRANSITIONS[state];
  const effortTotals = summarizeEffort(effortLog);
  const imbalance = getEffortImbalance(effortTotals);
  const effortFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  const remainingSeconds = response.pending
    ? Math.max(0, Math.ceil((response.pending.sentAt + 5000 - clockNow) / 1000))
    : null;

  useEffect(() => {
    if (!response.pending) return undefined;

    const controller = new AbortController();
    const pendingMessage = response.pending;
    const deadline = pendingMessage.sentAt + 5000;
    const clockInterval = window.setInterval(() => setClockNow(Date.now()), 250);

    waitUntilDeadline(deadline, controller.signal)
      .then(() => dispatchResponse({ type: 'TIMEOUT', id: pendingMessage.id }))
      .catch(() => {});

    return () => {
      controller.abort();
      window.clearInterval(clockInterval);
    };
  }, [response.pending, state, activeViewpoint]);

  function cancelPendingResponse(reason) {
    dispatchResponse({ type: 'CANCEL', reason });
  }

  function chooseRelationshipAction(event) {
    cancelPendingResponse('Đã hủy chờ phản hồi vì trạng thái mối quan hệ thay đổi.');
    dispatch({ type: event });
  }

  function switchViewpoint(viewpoint) {
    cancelPendingResponse('Đã hủy chờ phản hồi vì bạn chuyển sang góc nhìn khác.');
    setActiveViewpoint(viewpoint);
  }

  function sendMessage(event) {
    event.preventDefault();
    const text = messageInput.trim();
    if (!text || response.status === RESPONSE_STATUS.WAITING) return;

    dispatchResponse({ type: 'SEND', id: crypto.randomUUID(), sentAt: Date.now(), text });
    setMessageInput('');
  }

  function recordEffort(actor, multiplier) {
    dispatchEffort({
      type: 'ADD_SIGNAL',
      signal: { id: crypto.randomUUID(), actor, steps: 1, multiplier },
    });
  }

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
                  onClick={() => chooseRelationshipAction(action.event)}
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

        <section className="response-section" aria-labelledby="response-title">
          <div className="response-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> THỬ NGHE TÍN HIỆU</p>
              <h2 id="response-title">Một tin nhắn, năm giây chờ</h2>
            </div>
            <p>Đây là mô phỏng tại trình duyệt. Không có tin nhắn nào được gửi đi.</p>
          </div>

          <div className="response-card">
            <fieldset className="viewpoint-control">
              <legend>Góc nhìn người gửi</legend>
              <button type="button" aria-pressed={activeViewpoint === EFFORT_ACTORS.EM} onClick={() => switchViewpoint(EFFORT_ACTORS.EM)}>Em</button>
              <button type="button" aria-pressed={activeViewpoint === EFFORT_ACTORS.AI_DO} onClick={() => switchViewpoint(EFFORT_ACTORS.AI_DO)}>Ai đó</button>
            </fieldset>

            <form className="message-form" onSubmit={sendMessage}>
              <label htmlFor={messageInputId}>Tin nhắn mô phỏng</label>
              <div className="message-input-row">
                <input
                  id={messageInputId}
                  name="message"
                  type="text"
                  maxLength={160}
                  value={messageInput}
                  onChange={(event) => setMessageInput(event.target.value)}
                  placeholder="Ví dụ: Cuối tuần này mình gặp nhé?"
                  aria-describedby="message-help"
                  disabled={response.status === RESPONSE_STATUS.WAITING}
                />
                <button className="send-button" type="submit" disabled={!messageInput.trim() || response.status === RESPONSE_STATUS.WAITING}>
                  Gửi tin nhắn
                </button>
              </div>
              <p id="message-help">Khi gửi, bộ đếm chờ phản hồi sẽ bắt đầu trong 5 giây.</p>
            </form>

            {response.pending && (
              <div className="waiting-state" aria-live="polite">
                <span>Đang chờ phản hồi từ {activeViewpoint === EFFORT_ACTORS.EM ? 'phía bên kia' : 'Em'}…</span>
                <strong>{remainingSeconds}s</strong>
                <button type="button" onClick={() => cancelPendingResponse('Bạn đã chủ động dừng bộ đếm chờ phản hồi.')}>Hủy chờ</button>
              </div>
            )}

            <output className={`response-alert${response.status === RESPONSE_STATUS.IGNORED ? ' is-red-flag' : ''}`} role="status" aria-live="polite">
              {response.message}
            </output>
          </div>
        </section>

        <section className="effort-section" aria-labelledby="effort-title">
          <div className="effort-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> VÍ DỤ MINH HỌA</p>
              <h2 id="effort-title">Nỗ lực có cân bằng?</h2>
            </div>
            <p className="effort-intro">Mỗi tín hiệu được ghi vào nhật ký. Tổng quy đổi luôn được tính từ các tín hiệu hiện có.</p>
          </div>

          <div className="effort-card">
            <div className="effort-table-wrap">
              <table className="effort-table">
                <caption>So sánh nỗ lực quy đổi giữa hai người</caption>
                <thead>
                  <tr>
                    <th scope="col">Người</th>
                    <th scope="col">Tín hiệu nỗ lực</th>
                    <th scope="col">Tổng quy đổi</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { actor: EFFORT_ACTORS.EM, name: 'Em cố', multiplier: 0.1 },
                    { actor: EFFORT_ACTORS.AI_DO, name: 'Ai đó cố', multiplier: 50 },
                  ].map(({ actor, name, multiplier }) => {
                    const signals = effortLog.filter((signal) => signal.actor === actor);
                    const steps = signals.reduce((total, signal) => total + signal.steps, 0);

                    return (
                      <tr key={actor}>
                        <th scope="row">{name}</th>
                        <td>{effortFormat.format(steps)} lần × {effortFormat.format(multiplier)}</td>
                        <td className="effort-total">{effortFormat.format(effortTotals[actor])}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {imbalance ? (
              <p className="imbalance-alert" role="status">
                <span aria-hidden="true">!</span>
                Mất cân bằng: {imbalance.largerActor === EFFORT_ACTORS.EM ? 'Em' : 'Ai đó'} đang đóng góp {Number.isFinite(imbalance.ratio) ? `${effortFormat.format(imbalance.ratio)} lần` : 'nhiều hơn'} mức nỗ lực quy đổi.
              </p>
            ) : (
              <p className="balanced-note" role="status">Nỗ lực quy đổi hiện chưa chênh lệch đáng kể.</p>
            )}

            <div className="effort-actions" aria-label="Ghi nhận thêm nỗ lực">
              <button className="effort-button" type="button" onClick={() => recordEffort(EFFORT_ACTORS.EM, 0.1)}>
                + Ghi nhận Em cố
              </button>
              <button className="effort-button" type="button" onClick={() => recordEffort(EFFORT_ACTORS.AI_DO, 50)}>
                + Ghi nhận Ai đó cố
              </button>
            </div>

            <details className="effort-log">
              <summary>Nhật ký tín hiệu ({effortLog.length})</summary>
              <ul>
                {effortLog.map((signal) => (
                  <li key={signal.id}>
                    <span>{signal.actor === EFFORT_ACTORS.EM ? 'Em' : 'Ai đó'}</span>
                    <span>{effortFormat.format(signal.steps)} × {effortFormat.format(signal.multiplier)} = {effortFormat.format(signal.steps * signal.multiplier)}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>

        <footer className="page-footer">
          <span>CHUYỆN CHƯA ĐẶT TÊN</span>
          <span>Mỗi mối quan hệ có nhịp điệu riêng.</span>
        </footer>
      </main>
    </div>
  );
}
