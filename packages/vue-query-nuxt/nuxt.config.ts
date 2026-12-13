// The consuming app supplies this virtual module at runtime.
export default defineNuxtConfig({
  typescript: {
    tsConfig: {
      compilerOptions: {
        paths: {
          "#build/internal.vue-query-plugin-hook": ["../src/runtime/pluginHook.virtual.ts"],
        },
      },
    },
  },
});
