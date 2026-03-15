import { defineStore } from 'pinia';
import { endpoints } from '@/api/endpoints';
import api from '@/api/axios';
import Form from 'vform';

export const useStrategicObjectiveStatusStore = defineStore('strategicObjectiveStatus', () => {
  const statuses = ref([]);

  const form = ref(
    new Form({
      status: null,
    })
  );

  const getAll = async (objectiveId) => {
    statuses.value = [];

    const { data } = await api.get(endpoints.strategicObjectiveStatus.getAll(objectiveId));
    statuses.value = data;
  };

  const create = async (objectiveId) => {
    form.value.clear();
    form.value.busy = true;
    try {
      const response = await api.post(endpoints.strategicObjectiveStatus.create(objectiveId), form.value.data());
      return response.data;
    } catch (error) {
      form.value.errors.set(error.response?.data?.errors || {});
      if (error?.response?.data) throw error.response.data;
      throw { message: 'Failed to update objective status.' };
    } finally {
      form.value.busy = false;
    }
  };

  const destroy = async (ids, objectiveId) => {
    try {
      const response = await api.post(endpoints.strategicObjectiveStatus.destroy(objectiveId), { ids });
      return response.data;
    } catch (error) {
      if (error?.response?.data) throw error.response.data;
      throw { message: 'Failed to delete objective statuses.' };
    }
  };

  const requirements = async (objectiveId) => {
    try {
      const { data } = await api.get(endpoints.strategicObjectiveStatus.requirements(objectiveId));
      return data;
    } catch (error) {
      throw { message: 'Failed to load requirements.' };
    }
  };

  const resetForm = () => {
    form.value.clear();
    form.value.errors.clear();
    form.value.reset();
    form.value.busy = false;
  };

  return {
    statuses,
    form,
    getAll,
    create,
    destroy,
    requirements,
    resetForm,
  };
});
