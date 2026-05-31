<template>
  <DefaultLayout>
    <PageStateWrapper
      :isLoading="isLoading"
      :hasError="hasError"
      :errorMessage="errorMessage"
      :onRetry="fetchWithState"
    >
      <!-- Breadcrumbs -->
      <Breadcrumbs
        :breadcrumbs="breadcrumbs"
        :pageTitle="t('actionFundDisbursement.list.breadTitle')"
      />

      <!-- Action buttons -->
      <div class="flex justify-end mt-4 mb-4 gap-4">
        <Button
          v-if="hasPermission(PERMISSIONS.DELETE_FUND_DISBURSEMENT) && selectedRows.length > 0 && selectedRowsCanBeDeleted"
          :icon="Trash"
          variant="danger-outline"
          customClass="sm:px-4"
          @click="() => deleteRows(selectedRows)"
        >
          {{ t('common.buttons.delete') }} ({{ selectedRows.length }})
        </Button>

        <LinkButton
          v-if="hasPermission(PERMISSIONS.CREATE_FUND_DISBURSEMENT)"
          :to="{ name: 'action-fund-disbursement-create' }"
          :icon="Plus"
          variant="primary"
          customClass="sm:px-4"
        >
          {{ t('actionFundDisbursement.btnAdd') }}
        </LinkButton>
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
        :data="store.actionFundDisbursements"
        :meta="store.meta"
        @pagination-change="onPageChange"
        @sorting-change="onSortChange"
        @row-selection-change="onRowSelectionChange"
        :resetSelectionKey="resetSelectionKey"
      />
    </PageStateWrapper>
  </DefaultLayout>
</template>
  
  <script setup>
import { Plus, Trash } from 'lucide-vue-next';

import { useCurrencyFormatter } from '@/composables/useCurrencyFormatter';
import { useThousandSeparator } from '@/composables/useThousandSeparator';

import { useActionFundDisbursementStore } from '@/store';
import { usePageState } from '@/composables/usePageState';
import { useDatatable } from '@/composables/useDatatable';
import { useSwalAlerte } from '@/composables/useSwalAlerte';

import DatatableSearchInput from '@/components/ui/DatatableSearchInput.vue';
import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';
import { getColumns } from './components/DataTableColumns';

import { usePermission } from '@/composables/usePermissions';
import PERMISSIONS from '@/constants/permissions';
const { hasPermission } = usePermission();

const { t } = useI18n();
const router = useRouter();
const store = useActionFundDisbursementStore();

const { formatCurrency } = useCurrencyFormatter();
const { formatNumber } = useThousandSeparator();

const breadcrumbs = [
  {
    title: 'sidebar.dashboard',
    disabled: false,
    to: '/',
  },
  {
    title: 'sidebar.financialManagement',
    disabled: true,
    to: null,
  },
  {
    title: 'sidebar.actionFundDisbursements',
    disabled: true,
    to: null,
  },
  {
    title: 'actionFundDisbursement.list.breadActive',
    disabled: true,
    to: {
      name: 'action-fund-disbursement',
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
const isActionInProgress = (row) => row?.action?.status?.code === 'in_progress';
const selectedDisbursementRows = computed(() =>
  store.actionFundDisbursements.filter((disbursement) =>
    selectedRows.value.includes(disbursement.id)
  )
);
const selectedRowsCanBeDeleted = computed(
  () =>
    selectedDisbursementRows.value.length === selectedRows.value.length &&
    selectedDisbursementRows.value.every(isActionInProgress)
);

const columns = getColumns({
  t,
  onExport: (url) => {
    window.open(url, '_blank');
  },
  onView: (id) => router.push({ name: 'action-fund-disbursement-show', params: { id } }),
  onEdit: (id) => router.push({ name: 'action-fund-disbursement-edit', params: { id } }),
  onDelete: (ids) => deleteRows(ids),
  formatNumber,
  formatCurrency,
});

const resetPageAndRefresh = async (clearSearch = false) => {
  if (clearSearch) searchTerm.value = null;
  store.resetServerParams();
  pagination.value.pageIndex = store.meta.current_page - 1;
  pagination.value.pageSize = store.meta.per_page;
  await fetchData();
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
  
