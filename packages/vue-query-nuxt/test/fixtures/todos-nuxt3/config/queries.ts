export default defineVueQueryPluginHook(() => ({
  pluginReturn: { provide: { configSource: "Custom query config" } },
}))
