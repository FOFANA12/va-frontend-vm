<template>
  <PageStateWrapper
    :isLoading="isLoading"
    :hasError="hasError"
    :errorMessage="errorMessage"
    :onRetry="fetchWithState"
  >
    <form @submit.prevent="onSubmit" @keydown="form.onKeydown($event)">
      <div class="flex justify-end mt-4 gap-4">
        <LinkButton
          :to="backRoute"
          variant="secondary"
          customClass="min-w-[100px] px-3 text-gray-700 hover:bg-gray-400"
        >
          {{ t('action.btnList') }}
        </LinkButton>

        <LinkButton
          v-if="hasPermission(PERMISSIONS.ACT_MANAGE_PLANNING)"
          :to="showRoute"
          variant="primary"
          class="min-w-[100px]"
        >
          <Eye class="w-5 h-5 mr-2" />
          {{ t('common.view') }}
        </LinkButton>

        <SubmitButton
          v-if="canEditPlanning"
          :busy="form.busy"
          customClass="min-w-[100px] bg-primary-500 px-3 text-white rounded-lg hover:bg-primary-600 transition duration-150 flex items-center justify-center"
        >
          <template #default>
            <Save class="w-5 h-5 mr-2" />
            {{ t('common.buttons.save') }}
          </template>

          <template #loading>
            <Save class="w-5 h-5 mr-2" />
            {{ t('common.buttons.processing') }}
          </template>
        </SubmitButton>
      </div>

      <div class="mt-6">
        <EditForm v-if="canEditPlanning" context="edit" />
        <ViewForm v-else :isPlanned="form.is_planned" />
      </div>
    </form>
  </PageStateWrapper>
</template>
    
<script setup>
import { Eye, Save } from 'lucide-vue-next';
import EditForm from './components/form/Edit.vue';
import ViewForm from './components/form/View.vue';

import { useActionStore, useActionPlanningStore, useAlertStore } from '@/store';
import { useSwalAlerte } from '@/composables/useSwalAlerte';
import { usePageState } from '@/composables/usePageState';
import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';

import { usePermission } from '@/composables/usePermissions';
import PERMISSIONS from '@/constants/permissions';
import { useActionRules } from '@/composables/useActionRules';
const { hasPermission } = usePermission();
const { canPlanned } = useActionRules();

const route = useRoute();
const store = useActionPlanningStore();
const actionStore = useActionStore();
const actionStatus = computed(() => actionStore.form?.status);
const controlStarted = computed(() => {
  const value = parseFloat(actionStore.form?.actual_progress_percent);
  return !Number.isNaN(value) && value > 0;
});
const alertStore = useAlertStore();
const { showSimpleAlerte } = useSwalAlerte();
const form = store.form;

store.resetForm();
alertStore.resetMessage();

const backRoute = computed(() => {
  return { name: 'action' };
});

const showRoute = computed(() => {
  return {
    name: route.name.replace(/-edit$/, '-show'),
    params: { id: route.params.id },
  };
});

const canEditPlanning = computed(() => {
  return (
    hasPermission(PERMISSIONS.ACT_MANAGE_PLANNING) &&
    canPlanned(actionStatus.value) &&
    !controlStarted.value
  );
});

const {
  isLoading,
  hasError,
  errorMessage,
  fetchData: fetchWithState,
} = usePageState(async () => {
  await Promise.all([store.requirements(), store.find(route.params.id, 'edit')]);
});

const onSubmit = async () => {
  alertStore.resetMessage();

  try {
    const result = await store.update(route.params.id);
    actionStore.form.is_planned = true;
    showSimpleAlerte({ icon: 'success', text: result.message });
  } catch (error) {
    const errors = error.errors || {};

    const firstPlanningError = Object.keys(errors).find((key) => key.startsWith('periods'));

    if (firstPlanningError) {
      const message = errors[firstPlanningError][0];
      alertStore.updateMessage('danger', message);
    }
  }
};

onMounted(async () => {
  await fetchWithState();
});
</script>
    
