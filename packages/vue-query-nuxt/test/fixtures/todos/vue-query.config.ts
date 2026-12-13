export default defineVueQueryPluginHook(() => ({
  dehydrateOptions: {
    shouldDehydrateQuery: ({ state }) => state.status === "success" || state.status === "error",
  },
  pluginReturn: { provide: { vueQueryFixture: "Configured through the plugin hook" } },
}));
