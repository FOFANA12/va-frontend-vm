<template>
  <DefaultLayout>
    <PageStateWrapper
      :isLoading="isLoading"
      :hasError="hasError"
      :errorMessage="errorMessage"
      :onRetry="fetchWithState"
    >
      <Breadcrumbs :breadcrumbs="route.meta.breadcrumbs" :pageTitle="t('actionPlan.breadTitle')" />
      <!-- Action buttons -->
      <div class="flex justify-end mt-4 mb-4 gap-4">
        <Button
          :icon="Upload"
          variant="secondary-outline"
          customClass="sm:px-4"
          @click="exportExcel"
        >
          {{ t('common.buttons.btnExportAll') }}
        </Button>

        <Button
          v-if="hasPermission(PERMISSIONS.CREATE_ACTION_PLAN)"
          :icon="Download"
          variant="secondary-outline"
          customClass="sm:px-4"
          @click="openImportModal"
        >
          {{ t('common.buttons.btnImport') }}
        </Button>

        <Button
          v-if="hasPermission(PERMISSIONS.DELETE_ACTION_PLAN) && selectedRows.length > 0"
          :icon="Trash"
          variant="danger-outline"
          customClass="sm:px-4"
          @click="() => deleteRows(selectedRows)"
        >
          {{ t('common.buttons.delete') }} ({{ selectedRows.length }})
        </Button>

        <Button
          v-if="hasPermission(PERMISSIONS.CREATE_ACTION_PLAN)"
          :icon="Plus"
          variant="primary"
          customClass="sm:px-4"
          @click="openCreateModal"
        >
          {{ t('actionPlan.btnAdd') }}
        </Button>
      </div>

      <!-- Search -->
      <div class="w-full md:w-1/2 relative mb-2">
        <DatatableSearchInput
          v-model="searchTerm"
          size="md"
          :placeholder="t('common.searchPlaceholder')"
          @search="onSearch"
        />
      </div>

      <!-- DataTable -->
      <DataTable
        :columns="columns"
        :data="store.actionPlans"
        :meta="store.meta"
        @pagination-change="onPageChange"
        @sorting-change="onSortChange"
        @row-selection-change="onRowSelectionChange"
        :resetSelectionKey="resetSelectionKey"
      />

      <!-- Modal -->
      <Modal ref="modal" @success="handleSuccess" />
      <ModalImport ref="modalImport" @success="handleSuccess" />
    </PageStateWrapper>
  </DefaultLayout>
</template>


<script setup>
import { useI18n } from 'vue-i18n';
import { Download, Plus, Trash, Upload } from 'lucide-vue-next';

import { endpoints } from '@/api/endpoints';
import { useActionPlanStore } from '@/store';
import { usePageState } from '@/composables/usePageState';
import { useDatatable } from '@/composables/useDatatable';
import { useSwalAlerte } from '@/composables/useSwalAlerte';

import DatatableSearchInput from '@/components/ui/DatatableSearchInput.vue';
import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';
import Modal from './components/Modal.vue';
import { getColumns } from './components/DataTableColumns';
import ModalImport from './components/ModalImport.vue';

import { usePermission } from '@/composables/usePermissions';
import PERMISSIONS from '@/constants/permissions';
const { hasPermission } = usePermission();

const { t } = useI18n();
const route = useRoute();
const store = useActionPlanStore();
const { showConfirm, showSimpleAlerte, showErrorModal } = useSwalAlerte();
const modal = ref(null);
const modalImport = ref(null);

const {
  searchTerm,
  selectedRows,
  resetSelectionKey,
  pagination,
  fetchData,
  onSearch,
  onPageChange,
  onSortChange,
  onRowSelectionChange,
} = useDatatable(store.getAll, { id: 'id', desc: true }, store);

const { isLoading, hasError, errorMessage, fetchData: fetchWithState } = usePageState(fetchData);

const openImportModal = () => {
  modalImport.value.openModal();
};

const exportExcel = async () => {
  window.open(endpoints.actionPlan.exportAll, '_blank');
};

const columns = getColumns({
  t,
  onCopy: (id) => openEditModal(id, 'duplicate'),
  onExport: (url) => {
    window.open(url, '_blank');
  },
  onView: (id) => openViewModal(id),
  onEdit: (id) => openEditModal(id, 'edit'),
  onDelete: (ids) => deleteRows(ids),
});

const resetPageAndRefresh = async (clearSearch = false) => {
  if (clearSearch) searchTerm.value = null;
  store.resetServerParams();
  pagination.value.pageIndex = store.meta.current_page - 1;
  pagination.value.pageSize = store.meta.per_page;
};

const handleSuccess = async (result) => {
  resetSelectionKey.value++;
  selectedRows.value = [];
  await resetPageAndRefresh(true);
  await fetchData();
  showSimpleAlerte({ icon: 'success', text: result.message });
};

const openCreateModal = () => modal.value.openCreateModal();
const openEditModal = (id, currentContext) => modal.value.openEditModal(id, currentContext);
const openViewModal = (id) => modal.value.openViewModal(id);

const deleteRows = async (ids) => {
  const isMultiple = Array.isArray(ids) && ids.length > 1;
  const confirmationMessage = isMultiple
    ? t('common.sweetalert.actions.confirmDeleteSelected')
    : t('common.sweetalert.actions.confirmDelete');

  const confirm = await showConfirm({ message: confirmationMessage });

  if (confirm.isConfirmed) {
    try {
      const result = await store.destroy(ids);
      showSimpleAlerte({ icon: 'success', text: result.message });
      resetSelectionKey.value++;
      selectedRows.value = [];
      await resetPageAndRefresh(true);
      await fetchData();
    } catch (error) {
      showErrorModal({
        title: t('common.errors.serverErrorTitle'),
        message: error.response?.data?.message ?? t('common.errors.defaultErrorMessage'),
      });
    }
  }
};

onMounted(async () => {
  await resetPageAndRefresh(true);
  await fetchWithState();
});
</script>

