export function useObjectiveRules() {
  const normalizeStatus = (status) => {
    if (!status) return null;
    if (typeof status === 'string') return status;
    if (typeof status === 'object' && status.code) return status.code;
    return null;
  };

  const isClosed = (status) => normalizeStatus(status) === 'closed';
  const isStopped = (status) => normalizeStatus(status) === 'stopped';
  const isLocked = (status) => {
    const code = normalizeStatus(status);
    return code === 'closed' || code === 'stopped';
  };

  // ---------------------------------------------------------
  // 🔵 ALIGNEMENT
  // - autorisé si NON closed et NON stopped
  // ---------------------------------------------------------
  const canManageAlignment = (status) => !isLocked(status);

  // ---------------------------------------------------------
  // 🔵 DECISIONS
  // - création : uniquement "engaged"
  // - gestion : interdit seulement si closed/stopped
  // ---------------------------------------------------------
  const canCreateDecision = (status) => normalizeStatus(status) === 'engaged';

  const canManageDecision = (status) => !isLocked(status);

  // ---------------------------------------------------------
  // 🔵 FICHIERS
  // - upload : toujours autorisé
  // - suppression : interdit si closed/stopped
  // ---------------------------------------------------------
  const canUploadFile = (status) => !isLocked(status);
  const canDeleteFile = (status) => !isLocked(status);

  return {
    normalizeStatus,
    isClosed,
    isStopped,
    isLocked,
    canManageAlignment,
    canCreateDecision,
    canManageDecision,
    canUploadFile,
    canDeleteFile,
  };
}
