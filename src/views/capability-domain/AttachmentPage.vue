<script setup>
import ListPage from '@/views/attachment/ListPage.vue';
import PERMISSIONS from '@/constants/permissions';

import { useMaillageRules } from '@/composables/useMaillageRules';
import { useCapabilityDomainStore } from '@/store';

const store = useCapabilityDomainStore();
const { canUploadFile, canDeleteFile } = useMaillageRules();

const route = useRoute();
const attachableType = 'capability_domains';
const attachableId = route.params.id;

const capabilityDomainStatus = computed(() => store.form?.status);
</script>

<template>
  <ListPage
    v-if="attachableId && attachableType"
    :attachable-type="attachableType"
    :attachable-id="attachableId"
    :permissions="{
      access: PERMISSIONS.ACCESS_CAPABILITY_DOMAINS,
      manage: PERMISSIONS.ACCESS_CAPABILITY_DOMAINS,
    }"
    :rules="{
      canUpload: () => canUploadFile(capabilityDomainStatus),
      canDelete: () => canDeleteFile(capabilityDomainStatus),
    }"
  >
    <template #return-list-btn>
      <LinkButton
        :to="{ name: 'capabilityDomain' }"
        variant="secondary"
        customClass="min-w-[100px] px-3 text-gray-700 hover:bg-gray-400"
      >
        {{ t('capabilityDomain.btnList') }}
      </LinkButton>
    </template>
  </ListPage>
</template>
