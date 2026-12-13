export default defineVueQueryPluginHook(() => ({
  pluginReturn: { provide: { vueQueryFixture: "Configured through the plugin hook" } },
}));
