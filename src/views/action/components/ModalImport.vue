<template>
  <CustomModal size="md" :isModalOpen="isModalOpen" @update:isModalOpen="closeModal">
    <!-- Title -->
    <template #title>
      <h2 class="text-md font-semibold">
        {{ t('action.import.modalTitle') }}
      </h2>
    </template>

    <!-- Body -->
    <template #body>
      <form @submit.prevent="onSubmit">
        <div class="grid grid-cols-12 gap-6">
          <!-- File Upload -->
          <div class="col-span-12">
            <label for="import_file" class="mb-1 block text-sm font-medium text-gray-700">
              {{ t('action.import.file') }}
            </label>

            <div class="relative">
              <input
                id="import_file"
                ref="fileInput"
                type="file"
                class="hidden"
                accept=".xlsx,.xls,.csv"
                @change="onChangeFile"
              />

              <div
                class="w-full py-2.5 px-3 rounded-lg text-sm bg-white border cursor-pointer flex items-center justify-between border-gray-300 hover:border-primary-400"
                @click="triggerFileSelection"
              >
                <span class="truncate text-gray-500">
                  {{
                    form.import_file
                      ? form.import_file.name
                      : t('action.import.filePlaceholder')
                  }}
                </span>

                <Upload v-if="!form.import_file" class="w-5 h-5 text-gray-400" />

                <button
                  v-if="form.import_file"
                  type="button"
                  @click.prevent.stop="clearFile"
                  class="text-gray-400 hover:text-red-500"
                >
                  <X class="w-5 h-5" />
                </button>
              </div>
            </div>

            <p v-if="form.errors.get('import_file')" class="text-red-500 text-xs mt-1">
              {{ form.errors.get('import_file') }}
            </p>
          </div>

          <!-- Import Errors -->
          <div v-if="importErrors.length" class="col-span-12">
            <div class="bg-red-50 border border-red-200 rounded-lg p-3">
              <p class="font-semibold text-red-600 mb-2">
                {{ t('action.import.errorsTitle') }}
              </p>
              <ul class="text-sm text-red-700 list-disc pl-5 space-y-1 max-h-48 overflow-auto">
                <li v-for="(err, index) in importErrors" :key="index">
                  <template v-if="err.row && err.row > 0">
                    {{ t('action.import.row') }} {{ err.row }} :
                  </template>
                  {{ err.errors.join(', ') }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </template>

    <!-- Buttons -->
    <template #buttons>
      <div class="flex gap-4">
        <Button variant="secondary" @click="closeModal">
          {{ t('common.modal.buttons.cancel') }}
        </Button>

        <Button variant="primary" @click="onSubmit">
          {{ t('action.import.submit') }}
        </Button>
      </div>
    </template>
  </CustomModal>
</template>

<script setup>
import { Upload, X } from 'lucide-vue-next';
import { useActionStore } from '@/store/action';
import Form from 'vform';

const { t } = useI18n();
const emit = defineEmits(['success']);

const store = useActionStore();

const isModalOpen = ref(false);
const importErrors = ref([]);
const fileInput = ref(null);

const form = ref(
  new Form({
    import_file: null
  })
);

const triggerFileSelection = () => {
  fileInput.value.click();
};

const onChangeFile = (e) => {
  form.value.import_file = e.target.files[0];
  form.value.errors.clear('import_file');
};

const clearFile = () => {
  form.value.import_file = null;
  fileInput.value.value = null;
};

const closeModal = () => {
  isModalOpen.value = false;
  importErrors.value = [];
  form.value.reset();
};

const onSubmit = async () => {
  importErrors.value = [];
  if (!form.value.import_file) {
    form.value.errors.set({
      import_file: t('action.import.fileRequired'),
    });
    return;
  }

  try {
    const data = new FormData();
    data.append('import_file', form.value.import_file);

    const result = await store.importAction(data);
    emit('success', result);
    closeModal();
  } catch (error) {
    importErrors.value = error?.errors || [];
  }
};

const openModal = () => {
  form.value.reset();
  isModalOpen.value = true;
};

defineExpose({ openModal });
</script>
