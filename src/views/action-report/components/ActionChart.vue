<template>
  <div>
    <LineChart
      v-if="progress.chart_type?.code === 'LINE'"
      :labels="labels"
      :datasets="datasets"
      :unit="progress.unit"
      :height="400"
    />

    <BarChart
      v-else-if="progress.chart_type?.code === 'BAR'"
      :labels="labels"
      :datasets="datasets"
      :unit="progress.unit"
      :height="400"
    />

    <PieChart
      v-else-if="progress.chart_type?.code === 'PIE'"
      :labels="labels"
      :datasets="datasets"
      :unit="progress.unit"
      :height="400"
    />

    <DoughnutGaugeChart
      v-else-if="progress.chart_type?.code === 'GAUGE'"
      :labels="labels"
      :datasets="datasets"
      :unit="progress.unit"
      :height="400"
    />

    <!-- fallback Table -->
    <table class="min-w-full text-sm bg-white border border-gray-200 table-auto mt-6">
      <thead class="bg-gray-100">
        <tr>
          <th class="p-2 border text-left w-1/5">
            {{ t('report.periods.period') }}
          </th>
          <th class="p-2 border text-right w-1/5">{{ t('report.periods.planned') }} (P)</th>
          <th class="p-2 border text-right w-1/5">{{ t('report.periods.realized') }} (Tr)</th>
          <th class="p-2 border text-right w-1/5">{{ t('report.periods.variance') }} (Tr - P)</th>
          <th class="p-2 border text-right w-1/5">
            {{ t('report.periods.performanceIndex') }} (Tr / P)
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in progress.rows" :key="index" class="hover:bg-gray-50">
          <td class="p-2 border truncate">{{ row.period }}</td>
          <td class="p-2 border text-right">{{ row.planned_percent }} %</td>
          <td class="p-2 border text-right">
            {{ row.realized_percent !== null ? row.realized_percent + ' %' : 'N/A' }}
          </td>
          <td class="p-2 border text-right">
            {{ row.variance !== null ? row.variance + ' %' : 'N/A' }}
          </td>
          <td class="p-2 border text-right">
            {{ row.performance_index !== null ? row.performance_index : 'N/A' }}
          </td>
        </tr>

        <tr v-if="!progress.rows || progress.rows.length === 0">
          <td colspan="5" class="text-center py-4 text-gray-500">
            {{ t('report.periods.noData') }}
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="5" class="p-2 border text-right text-xl font-semibold">
            % {{ t('report.periods.overallProgress') }} : {{ progress.overall_progress }} %
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>

<script setup>
import LineChart from '@/components/ui/charts/LineChart.vue';
import BarChart from '@/components/ui/charts/BarChart.vue';
import PieChart from '@/components/ui/charts/PieChart.vue';
import DoughnutGaugeChart from '@/components/ui/charts/DoughnutGaugeChart.vue';

const { t } = useI18n();

const props = defineProps({
  progress: { type: Object, required: true },
});

const labels = computed(() => {
  if (props.progress.chart_type?.code === 'LINE' || props.progress.chart_type?.code === 'BAR') {
    return (props.progress.rows || []).map((p, idx) => `P${idx + 1} (${p.period})`);
  }
  return [t('charts.forecast'), t('charts.actual')];
});

const datasets = computed(() => {
  if (!props.progress.rows) return [];
  if (props.progress.chart_type?.code === 'LINE' || props.progress.chart_type?.code === 'BAR') {
    const datasets = [
      {
        label: t('charts.forecast'),
        data: props.progress.rows.map((r) => r.planned_percent),
        borderColor: '#f97316',
        backgroundColor: 'rgba(249,115,22,0.3)',
      },
    ];

    if (showActual.value) {
      datasets.push({
        label: t('charts.actual'),
        data: props.progress.rows.map((r) => r.realized_percent),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34,197,94,0.3)',
      });
    }

    return datasets;
  }

  return [
    {
      data:
        props.progress.chart_type?.code === 'PIE'
          ? [props.progress.actual_progress_percent, props.progress.overall_progress]
          : [props.progress.overall_progress, props.progress.actual_progress_percent],
      backgroundColor:
        props.progress.chart_type?.code === 'PIE' ? ['#3b82f6', '#22c55e'] : ['#e5e7eb', '#22c55e'],
    },
  ];
});

const showActual = computed(() => {
  if (!props.progress.rows || !props.progress.rows.length) return false;
  return props.progress.rows.some((p) => p.realized_percent > 0);
});
</script>
