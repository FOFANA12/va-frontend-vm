<template>
  <div ref="ganttEl" class="gantt-container"></div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import { gantt } from 'dhtmlx-gantt';
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css';

// Props
const props = defineProps({
  phases: {
    type: Object,
    default: () => ({ data: [], links: [] }),
  },
});

// Emits
const emit = defineEmits(['task-selected', 'task-dbclick']);

const ganttEl = ref(null);

// Init Gantt
const initGantt = () => {
  gantt.config.xml_date = '%Y-%m-%d';
  gantt.config.date_format = '%d/%m/%Y';
  gantt.config.date_grid = '%d/%m/%Y';
  gantt.config.drag_links = false;
  gantt.config.drag_progress = false;
  gantt.config.drag_move = false;
  gantt.config.drag_resize = false;
  gantt.config.scale_unit = 'month';
  gantt.config.date_scale = '%m/%Y';

  // Vue Mois (comme tu le veux)
  gantt.config.scale_unit = 'month';
  gantt.config.date_scale = '%m/%Y';
  gantt.config.scales = [
    { unit: 'month', step: 1, format: '%F %Y' },
    { unit: 'day', step: 1, format: '%j' },
  ];

  gantt.config.grid_width = 520;
  gantt.config.min_grid_column_width = 150;
  gantt.config.autosize = 'y';

  gantt.i18n.setLocale('fr');

  gantt.config.columns = [
    {
      name: 'text',
      label: 'Phase / Tâche',
      tree: true,
      width: '*',
      min_width: 300,
      resize: true,
    },
    {
      name: 'start_date',
      label: 'Début',
      align: 'center',
      width: 120,
    },
    {
      name: 'end_date',
      label: 'Fin',
      align: 'center',
      width: 120,
    },
    {
      name: 'duration',
      label: 'Durée',
      align: 'center',
      width: 90,
    },
  ];

  gantt.templates.task_end_date = (date) => gantt.templates.task_date(new Date(date.valueOf() - 1));

  gantt.attachEvent('onTaskSelected', (id) => {
    emit('task-selected', gantt.getTask(id));
  });

  gantt.attachEvent('onTaskDblClick', (id) => {
    emit('task-dbclick', gantt.getTask(id));
    return false;
  });

  gantt.init(ganttEl.value);
  gantt.parse(props.phases);
};

// Watch phases (rechargement)
watch(
  () => props.phases,
  (newVal) => {
    gantt.clearAll();
    gantt.parse(newVal);
  },
  { deep: true }
);

onMounted(() => {
  initGantt();
});

onBeforeUnmount(() => {
  gantt.clearAll();
});
</script>

<style>
.gantt-container {
  width: 100%;
  height: 500px;
}
</style>
