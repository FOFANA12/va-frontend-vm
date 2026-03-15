export const strategicObjectiveStatusRoutes = (mode = 'edit') => {
  const pageTitleKey = mode === 'show' ? 'strategicObjective.view.pageTitle' : `strategicObjective.${mode}.pageTitle`;

  return [
    {
      path: 'statuses',
      name: `strategicObjective-${mode}-status`,
      component: () => import('@/views/objective-status/ListPage.vue'),
      meta: { auth: true, title: pageTitleKey },
    },
  ];
};
