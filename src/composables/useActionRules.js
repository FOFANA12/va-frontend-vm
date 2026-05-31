export function useActionRules() {
  const normalizeStatus = (status) => {
    if (!status) return null;
    if (typeof status === 'string') return status;
    if (typeof status === 'object' && status.code) return status.code;
    if (typeof status === 'object' && status.status) return normalizeStatus(status.status);
    return null;
  };

  const numberValue = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  // Statuts finaux : aucune modification possible (sauf upload)
  const isFinalState = (status) => {
    const code = normalizeStatus(status);
    return code === 'closed' || code === 'stopped';
  };

  const isClosed = (status) => normalizeStatus(status) === 'closed';
  const isStopped = (status) => normalizeStatus(status) === 'stopped';

  // Utilisé dans RowActions / ViewPage pour cacher Edit/Delete
  // draft, created, planned → non locked
  // in_progress, stopped, closed → locked
  const isLocked = (status) => {
    const code = normalizeStatus(status);
    return code === 'in_progress' || code === 'stopped' || code === 'closed';
  };

  // -------------------------------------------------------------------
  // MODIFICATION DE L'ACTION
  // draft ❌ | created ✅ | planned ✅ | in_progress ❌ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const hasBlockingActivity = (action) => {
    if (!action || typeof action !== 'object') return false;

    return (
      numberValue(action.actual_progress_percent) > 0 ||
      numberValue(action.total_receipt_fund) > 0 ||
      numberValue(action.total_disbursement_fund) > 0
    );
  };

  const canManageAction = (actionOrStatus) =>
    ['created', 'planned'].includes(normalizeStatus(actionOrStatus)) &&
    !hasBlockingActivity(actionOrStatus);

  // -------------------------------------------------------------------
  // PLANNING
  // Autorisé quand l'action est créée ou déjà planifiée
  // draft ❌ | created ✅ | planned ✅ | in_progress ❌ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const canPlanned = (status) => ['created', 'planned'].includes(normalizeStatus(status));

  // -------------------------------------------------------------------
  // PHASES
  // Structure (créer/éditer/supprimer phases & tâches) : avant exécution seulement
  // draft ✅ | created ✅ | planned ✅ | in_progress ❌ | stopped ❌ | closed ❌
  const canManagePhases = (status) => !isLocked(status);

  // Statut des tâches (cocher/décocher) : autorisé pendant l'exécution
  // draft ✅ | created ✅ | planned ✅ | in_progress ✅ | stopped ❌ | closed ❌
  const canUpdateTaskStatus = (status) => !isFinalState(status);
  // -------------------------------------------------------------------

  // -------------------------------------------------------------------
  // CONTRÔLES
  // Création ET gestion uniquement pendant l'exécution (in_progress)
  // draft ❌ | created ❌ | planned ❌ | in_progress ✅ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const canCreateControl = (status) => normalizeStatus(status) === 'in_progress';
  const canManageControl = (status) => normalizeStatus(status) === 'in_progress';

  // -------------------------------------------------------------------
  // DÉCISIONS
  // Création ET gestion uniquement pendant l'exécution (in_progress)
  // draft ❌ | created ❌ | planned ❌ | in_progress ✅ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const canCreateDecision = (status) => normalizeStatus(status) === 'in_progress';
  const canManageDecision = (status) => normalizeStatus(status) === 'in_progress';

  // -------------------------------------------------------------------
  // FICHIERS
  // Upload : toujours autorisé
  // Suppression : interdit uniquement en état final (stopped/closed)
  // draft ✅ | created ✅ | planned ✅ | in_progress ✅ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const canUploadFile = (status) => !isFinalState(status);
  const canDeleteFile = (status) => !isFinalState(status);

  // -------------------------------------------------------------------
  // ALIGNEMENT
  // Autorisé tant que l'action n'est pas dans un état final
  // draft ✅ | created ✅ | planned ✅ | in_progress ✅ | stopped ❌ | closed ❌
  // -------------------------------------------------------------------
  const canManageAlignment = (status) => !isFinalState(status);

  return {
    normalizeStatus,
    isClosed,
    isStopped,
    isFinalState,
    isLocked,
    hasBlockingActivity,
    canManageAction,
    canPlanned,
    canManagePhases,
    canUpdateTaskStatus,
    canCreateControl,
    canManageControl,
    canCreateDecision,
    canManageDecision,
    canUploadFile,
    canDeleteFile,
    canManageAlignment,
  };
}
