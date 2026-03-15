export function useMaillageRules() {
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
  // 🔵 FICHIERS
  // - upload : toujours autorisé
  // - suppression : interdit si closed/stopped
  // ---------------------------------------------------------
  const canUploadFile = () => true;

  const canDeleteFile = (status) => !isLocked(status);

  return {
    normalizeStatus,
    isClosed,
    isStopped,
    isLocked,
    canUploadFile,
    canDeleteFile,
  };
}
