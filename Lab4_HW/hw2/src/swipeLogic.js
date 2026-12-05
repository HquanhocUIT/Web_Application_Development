export function actionForKey(key) {
  return {
    ArrowLeft: 'DISLIKE',
    ArrowRight: 'LIKE',
    ArrowUp: 'SWIPE_UP',
  }[key] ?? null;
}

export function actionForSwipe(deltaX, deltaY) {
  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 50) return null;

  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX < 0 ? 'DISLIKE' : 'LIKE';
  }

  return deltaY <= -50 ? 'SWIPE_UP' : null;
}

export function addDecision(history, action, profiles) {
  if (history.length >= profiles.length) return history;

  return [...history, {
    profileId: profiles[history.length].slug ?? profiles[history.length].id,
    action,
  }];
}

export function undoDecision(history) {
  return history.length > 0 ? history.slice(0, -1) : history;
}

export function deriveSummary(history) {
  return history.reduce((summary, { action }) => {
    if (action === 'LIKE') {
      summary.score += 10;
      summary.likes += 1;
    } else if (action === 'DISLIKE') {
      summary.score -= 5;
      summary.dislikes += 1;
    } else {
      summary.score -= 5;
      summary.swipeUps += 1;
    }

    return summary;
  }, { score: 0, likes: 0, dislikes: 0, swipeUps: 0 });
}
