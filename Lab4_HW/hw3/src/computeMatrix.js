function percentage(part, whole) {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

export function computeMatrix(dossier) {
  if (!dossier) return [];

  return [
    {
      id: 'sanction',
      label: 'Sample duration comparison',
      input: `${dossier.sanctionHours} h / ${dossier.comparatorHours} h`,
      method: `${dossier.sanctionHours} ÷ ${dossier.comparatorHours}`,
      result: `${(dossier.sanctionHours / dossier.comparatorHours).toFixed(2)}×`,
    },
    {
      id: 'evidence',
      label: 'Example evidence coverage',
      input: `${dossier.evidenceAvailable} / ${dossier.evidenceExpected} items`,
      method: `${dossier.evidenceAvailable} ÷ ${dossier.evidenceExpected}`,
      result: `${percentage(dossier.evidenceAvailable, dossier.evidenceExpected)}%`,
    },
    {
      id: 'context',
      label: 'Example context coverage',
      input: `${dossier.contextAvailable} / ${dossier.contextExpected} items`,
      method: `${dossier.contextAvailable} ÷ ${dossier.contextExpected}`,
      result: `${percentage(dossier.contextAvailable, dossier.contextExpected)}%`,
    },
  ];
}
