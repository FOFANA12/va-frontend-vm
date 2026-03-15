import base from './urlBase';

export default {
  getAll: (objectiveId) => `${base.API}/strategic-objective-statuses/${objectiveId}`,
  requirements: (objectiveId) => `${base.API}/strategic-objective-statuses/${objectiveId}/requirements`,
  create: (objectiveId) => `${base.API}/strategic-objective-statuses/${objectiveId}`,
  destroy: (objectiveId) => `${base.API}/strategic-objective-statuses/${objectiveId}/destroy`,
};