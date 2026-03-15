<script setup>
import ListPage from '@/views/attachment/ListPage.vue';
import PERMISSIONS from '@/constants/permissions';

import { useMaillageRules } from '@/composables/useMaillageRules';
import { useStrategicDomainStore } from '@/store';

const store = useStrategicDomainStore();
const { canUploadFile, canDeleteFile } = useMaillageRules();

const route = useRoute();
const attachableType = 'strategic_domains';
const attachableId = route.params.id;

const strategicDomainStatus = computed(() => store.form?.status);
</script>

<template>
  <ListPage
    v-if="attachableId && attachableType"
    :attachable-type="attachableType"
    :attachable-id="attachableId"
    :permissions="{
      access: PERMISSIONS.ACCESS_STRATEGIC_DOMAINS,
      manage: PERMISSIONS.ACCESS_STRATEGIC_DOMAINS,
    }"
    :rules="{
      canUpload: () => canUploadFile(strategicDomainStatus),
      canDelete: () => canDeleteFile(strategicDomainStatus),
    }"
  >
    <template #return-list-btn>
      <LinkButton
        :to="{ name: 'strategicDomain' }"
        variant="secondary"
        customClass="min-w-[100px] px-3 text-gray-700 hover:bg-gray-400"
      >
        {{ t('strategicDomain.btnList') }}
      </LinkButton>
    </template>
  </ListPage>
</template>
