function filterEvidence(evidence, player, stage) {
  return evidence.filter((item) => {
    const matchesPlayer = player === 'all' || item.player === player;
    const matchesStage = stage === 'all' || item.stage === stage;
    return matchesPlayer && matchesStage;
  });
}

export { filterEvidence };
