export function waitUntilDeadline(deadline, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason ?? new DOMException('Đã hủy', 'AbortError'));
      return;
    }

    const finish = () => {
      signal.removeEventListener('abort', cancel);
      resolve();
    };
    const timerId = setTimeout(finish, Math.max(0, deadline - Date.now()));
    const cancel = () => {
      clearTimeout(timerId);
      signal.removeEventListener('abort', cancel);
      reject(signal.reason ?? new DOMException('Đã hủy', 'AbortError'));
    };

    signal.addEventListener('abort', cancel, { once: true });
  });
}
