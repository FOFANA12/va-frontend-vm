export default [
  {
    path: '/structures',
    name: 'structures',
    component: () => import('@/views/structure/StructurePage.vue'),
    meta: {
      auth: true,
      breadcrumbs: [
        { title: 'sidebar.dashboard', to: '/' },
        { title: 'sidebar.organizationalManagement', disabled: true },
        { title: 'sidebar.structures', disabled: true },
        { title: 'structure.breadActive', to: '/structures' },
      ],
      title: 'structure.pageTitle',
    },
  },
  {
    path: '/structures/org-chart/:id',
    name: 'structure-org-chart',
    component: () => import('@/views/structure/StructureOrgChartPage.vue'),
    meta: {
      auth: true,
      breadcrumbs: [
        { title: 'sidebar.dashboard', to: '/' },
        { title: 'sidebar.organizationalManagement', disabled: true },
        { title: 'sidebar.structures', to: '/structures' },
        { title: 'structure.breadActiveOrgChart', disabled: true },
      ],
      title: 'structure.orgChartTitle',
    },
  },
];
