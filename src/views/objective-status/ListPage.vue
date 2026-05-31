<template>
  <PageStateWrapper
    :isLoading="isLoading"
    :hasError="hasError"
    :errorMessage="errorMessage"
    :onRetry="fetchWithState"
  >
    <!-- Indicator buttons -->
    <div class="flex justify-end mt-4 mb-6 gap-4">
      <LinkButton
        :to="{ name: 'strategicObjective' }"
        variant="secondary"
        customClass="min-w-[100px] px-3 sm:px-3 text-gray-700 hover:bg-gray-400"
      >
        {{ t('strategicObjective.btnList') }}
      </LinkButton>

      <Button
        v-if="hasPermission(PERMISSIONS.OBJ_MANAGE_STATUS)"
        :icon="Plus"
        variant="primary"
        customClass="sm:px-4"
        @click="openStatusModal"
      >
        {{ t('strategicObjectiveStatus.btnAdd') }}
      </Button>
    </div>

    <!-- Add table here -->
    <div class="w-full bg-white mx-auto rounded-lg mb-4 overflow-hidden">
      <table class="min-w-full table-auto border-collapse">
        <thead class="bg-white text-gray-700">
          <tr>
            <th class="w-2/5 px-4 py-1.5 border-b border-gray-300 text-left">
              {{ t('strategicObjectiveStatus.table.date') }}
            </th>
            <th class="w-2/5 px-4 py-1.5 border-b border-gray-300 text-left">
              {{ t('common.table.status.label') }}
            </th>
            <th class="w-1/5 px-4 py-1.5 border-b border-gray-300 text-left">
              {{ t('common.author') }}
            </th>
            <th class="px-4 py-1.5 border-b border-gray-300 text-center w-[120px]">
              {{ t('common.table.actions') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!objectiveStatusStore.statuses || objectiveStatusStore.statuses.length === 0">
            <td colspan="4" class="bg-white text-center py-4 text-gray-500 border border-gray-100">
              {{ t('strategicObjectiveStatus.table.noData') }}
            </td>
          </tr>
          <tr
            v-for="item in objectiveStatusStore.statuses"
            :key="item.uuid"
            class="bg-white hover:bg-gray-50 transition"
          >
            <td class="px-4 py-2 border-t border-gray-200">
              {{ item.status_date }}
            </td>
            <td class="px-4 py-2 border-t border-gray-200">
              <StatusBadge :status="item.status" />
            </td>
            <td class="px-4 py-2 border-t border-gray-200">
              {{ item.author }}
            </td>
            <td class="px-4 py-2 border-t border-gray-200 text-center">
              <button
                v-if="
                  hasPermission(PERMISSIONS.OBJ_MANAGE_STATUS) &&
                  objectiveStatusStore.statuses.length > 1
                "
                type="button"
                class="text-red-500 hover:text-red-700 transition"
                @click.stop.prevent="deleteRows([item.id])"
              >
                <TrashIcon class="w-5 h-5" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <StatusModal ref="statusModal" @success="handleSuccess" />
  </PageStateWrapper>
</template>
  
  <script setup>
import { Plus, Trash, TrashIcon } from 'lucide-vue-next';
import { useStrategicObjectiveStatusStore, useStrategicObjectiveStore } from '@/store';
import StatusBadge from '@/components/ui/StatusBadge.vue';

import { usePageState } from '@/composables/usePageState';
import { useSwalAlerte } from '@/composables/useSwalAlerte';

import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';
import StatusModal from './components/StatusModal.vue';

import { usePermission } from '@/composables/usePermissions';
import PERMISSIONS from '@/constants/permissions';
const { hasPermission } = usePermission();

const { t } = useI18n();
const route = useRoute();
const objectiveStatusStore = useStrategicObjectiveStatusStore();
const objectiveStore = useStrategicObjectiveStore();

const { showConfirm, showSimpleAlerte, showErrorModal } = useSwalAlerte();
const statusModal = ref(null);

const {
  isLoading,
  hasError,
  errorMessage,
  fetchData: fetchWithState,
} = usePageState(async () => {
  await objectiveStatusStore.getAll(route.params.id);
});

const openStatusModal = () => {
  statusModal.value?.openStatusModal(route.params.id);
};

const handleSuccess = async (result) => {
  await fetchWithState();
  showSimpleAlerte({ icon: 'success', text: result.message });
};

const deleteRows = async (ids) => {
  const isMultiple = Array.isArray(ids) && ids.length > 1;
  const confirmationMessage = isMultiple
    ? t('common.sweetalert.actions.confirmDeleteSelected')
    : t('common.sweetalert.actions.confirmDelete');

  const confirm = await showConfirm({ message: confirmationMessage });

  if (confirm.isConfirmed) {
    try {
      const result = await objectiveStatusStore.destroy(ids, route.params.id);
      showSimpleAlerte({ icon: 'success', text: result.message });

      objectiveStore.form.status = result.status?.status ?? null;
      objectiveStore.form.status_changed_at = result.status?.status_date ?? null;
      objectiveStore.form.status_changed_by = result.status?.author ?? null;

      await fetchWithState();
    } catch (error) {
      showErrorModal({
        title: t('common.errors.serverErrorTitle'),
        message: error.response?.data?.message ?? t('common.errors.defaultErrorMessage'),
      });
    }
  }
};

onMounted(async () => {
  await fetchWithState();
});
</script>
  
