<script setup>
import ListPage from '@/views/attachment/ListPage.vue';
import PERMISSIONS from '@/constants/permissions';


import { useMaillageRules } from '@/composables/useMaillageRules';
import { useElementaryLevelStore } from '@/store';

const store = useElementaryLevelStore();
const { canUploadFile, canDeleteFile } = useMaillageRules();

const route = useRoute();
const attachableType = 'elementary_levels';
const attachableId = route.params.id;

const elementaryLevelStatus = computed(() => store.form?.status);
</script>

<template>
  <ListPage
    v-if="attachableId && attachableType"
    :attachable-type="attachableType"
    :attachable-id="attachableId"
    :permissions="{
      access: PERMISSIONS.ACCESS_ELEMENTARY_LEVELS,
      manage: PERMISSIONS.ACCESS_ELEMENTARY_LEVELS,
    }"
     :rules="{
      canUpload: () => canUploadFile(elementaryLevelStatus),
      canDelete: () => canDeleteFile(elementaryLevelStatus),
    }"
  >
    <template #return-list-btn>
      <LinkButton
        :to="{ name: 'elementaryLevel' }"
        variant="secondary"
        customClass="min-w-[100px] px-3 text-gray-700 hover:bg-gray-400"
      >
        {{ t('elementaryLevel.btnList') }}
      </LinkButton>
    </template>
  </ListPage>
</template>
