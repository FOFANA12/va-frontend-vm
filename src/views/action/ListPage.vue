<template>
  <DefaultLayout>
    <PageStateWrapper
      :isLoading="isLoading"
      :hasError="hasError"
      :errorMessage="errorMessage"
      :onRetry="fetchWithState"
    >
      <!-- Breadcrumbs -->
      <Breadcrumbs :breadcrumbs="breadcrumbs" :pageTitle="t('action.list.breadTitle')" />

      <!-- Action buttons -->
      <div class="flex justify-end mt-4 mb-4 gap-4">
        <Button
          v-if="hasPermission(PERMISSIONS.CREATE_ACTION)"
          :icon="Download"
          variant="secondary-outline"
          customClass="sm:px-4"
          @click="openImportModal"
        >
          {{ t('common.buttons.btnImport') }}
        </Button>

        <Button
          v-if="hasPermission(PERMISSIONS.DELETE_ACTION) && selectedRows.length > 0 && selectedRowsCanBeDeleted"
          :icon="Trash"
          variant="danger-outline"
          customClass="sm:px-4"
          @click="() => deleteRows(selectedRows)"
        >
          {{ t('common.buttons.delete') }} ({{ selectedRows.length }})
        </Button>

        <LinkButton
          v-if="hasPermission(PERMISSIONS.CREATE_ACTION)"
          :to="{ name: 'action-create' }"
          :icon="Plus"
          variant="primary"
          customClass="sm:px-4"
        >
          {{ t('action.btnAdd') }}
        </LinkButton>
      </div>

      <!-- Filters -->
      <FilterPanel v-model="filters" @filter="onFilter" />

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
        :data="store.actions"
        :meta="store.meta"
        @pagination-change="onPageChange"
        @sorting-change="onSortChange"
        @row-selection-change="onRowSelectionChange"
        :resetSelectionKey="resetSelectionKey"
      />

      <ModalImport ref="modalImport" @success="handleSuccess" />
    </PageStateWrapper>
  </DefaultLayout>
</template>
  
  <script setup>
import { Plus, Trash, Download } from 'lucide-vue-next';

import { useActionStore } from '@/store';
import { usePageState } from '@/composables/usePageState';
import { useDatatable } from '@/composables/useDatatable';
import { useSwalAlerte } from '@/composables/useSwalAlerte';
import { useActionRules } from '@/composables/useActionRules';

import DatatableSearchInput from '@/components/ui/DatatableSearchInput.vue';
import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';
import { getColumns } from './components/DataTableColumns';
import ModalImport from './components/ModalImport.vue';

import { usePermission } from '@/composables/usePermissions';
import PERMISSIONS from '@/constants/permissions';
const { hasPermission } = usePermission();

import FilterPanel from './components/FilterPanel.vue';

import { useCurrencyFormatter } from '@/composables/useCurrencyFormatter';
const { formatCurrency } = useCurrencyFormatter();

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const store = useActionStore();
const modalImport = ref(null);
const { canManageAction } = useActionRules();

const breadcrumbs = [
  {
    title: 'sidebar.dashboard',
    disabled: false,
    to: '/',
  },
  {
    title: 'sidebar.operationalManagement',
    disabled: true,
    to: null,
  },
  {
    title: 'sidebar.actions',
    disabled: true,
    to: null,
  },
  {
    title: 'action.list.breadActive',
    disabled: true,
    to: {
      name: 'action',
    },
  },
];

const { showConfirm, showSimpleAlerte, showErrorModal } = useSwalAlerte();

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
const selectedActionRows = computed(() =>
  store.actions.filter((action) => selectedRows.value.includes(action.id))
);
const selectedRowsCanBeDeleted = computed(
  () =>
    selectedActionRows.value.length === selectedRows.value.length &&
    selectedActionRows.value.every((action) => canManageAction(action))
);

const openImportModal = () => {
  modalImport.value.openModal();
};

const handleSuccess = async (result) => {
  resetSelectionKey.value++;
  selectedRows.value = [];
  await resetPageAndRefresh(true);
  await fetchData();
  showSimpleAlerte({ icon: 'success', text: result.message });
};

const columns = getColumns({
  t,
  onCopy: (id) => router.push({ name: 'action-create', params: { id } }),
  onView: (id) => router.push({ name: 'action-show', params: { id } }),
  onEdit: (id) => router.push({ name: 'action-edit', params: { id } }),
  onDelete: (ids) => deleteRows(ids),
  formatCurrency,
});

const filters = ref({
  status: route.query.status ?? '',
  state: route.query.state ?? '',
  nature: route.query.nature ?? '',
});

const onFilter = async (activeFilters) => {
  store.setFilters(activeFilters);
  pagination.value.pageIndex = 0;
  await fetchData();
};

const resetPageAndRefresh = async (clearSearch = false) => {
  if (clearSearch) searchTerm.value = null;
  store.resetServerParams();
  pagination.value.pageIndex = store.meta.current_page - 1;
  pagination.value.pageSize = store.meta.per_page;
};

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
  await store.getFilters();

  const hasQueryFilters = route.query.status || route.query.state || route.query.nature;

  if (hasQueryFilters) {
    store.setFilters(filters.value);
    pagination.value.pageIndex = 0;
    await fetchWithState();
    return;
  }

  await resetPageAndRefresh(true);
  await fetchWithState();
});
</script>
  
