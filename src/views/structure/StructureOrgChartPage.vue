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
        :breadcrumbs="route.meta.breadcrumbs"
        :pageTitle="t('structure.orgChartTitle')"
      />

      <!-- Header / Actions -->
      <div class="flex justify-end items-center mt-4 mb-6">
        <Button variant="secondary" @click="goBack">
          {{ t('structure.btnList') }}
        </Button>
      </div>

      <!-- Organigramme -->
      <div class="bg-white border rounded-lg p-4 overflow-auto">
        <div v-if="!orgChart">
          <p class="text-center text-gray-500 py-10">
            {{ t('structure.orgChartEmpty') }}
          </p>
        </div>

        <div class="org-container" v-else>
          <Vue3TreeOrg
            :data="orgChart"
            :collapsable="true"
            :horizontal="false"
            :expand-all="true"
            :center="true"
            :zoom="1"
            :default-expand-level="Infinity"
            :draggable="false"
            :draggable-on-node="false"
            :node-draggable="false"
            :clone-node-drag="false"
            :pan="false"
          />
        </div>
      </div>
    </PageStateWrapper>
  </DefaultLayout>
</template>

<script setup>
import PageStateWrapper from '@/components/layout/PageStateWrapper.vue';
import { Vue3TreeOrg } from 'vue3-tree-org';
import 'vue3-tree-org/lib/vue3-tree-org.css';

import { useStructureStore } from '@/store';
import { usePageState } from '@/composables/usePageState';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useStructureStore();

const orgChart = computed(() => store.orgChart);

/**
 * Fetch org chart
 */
const fetchOrgChart = async () => {
  const structureId = route.params.id;
  if (!structureId) return;

  await store.getOrgChart(structureId);
};

const {
  isLoading,
  hasError,
  errorMessage,
  fetchData: fetchWithState,
} = usePageState(fetchOrgChart);

const goBack = () => {
  router.push({ name: 'structures' });
};

const typeColors = {
  STATE: 'bg-blue-600 text-white',
  STRATEGIC: 'bg-green-600 text-white',
  OPERATIONAL: 'bg-orange-500 text-white',
  VIRTUAL: 'bg-gray-400 text-white',
}

onMounted(async () => {
  await fetchWithState();
});
</script>

<style scoped>
.org-container {
  width: 100%;
  height: 70vh; /* IMPORTANT */
  overflow: auto;
}

.org-tree {
  margin: auto;
  pointer-events: auto;
}
</style>
