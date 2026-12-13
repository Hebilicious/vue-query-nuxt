import type { PluginHookParameters, PluginHookReturn } from "./types";

// The consuming Nuxt app generates this module from its own configuration.
export const pluginHook: (options: PluginHookParameters) => PluginHookReturn = () => ({
  pluginReturn: {},
  vueQueryPluginOptions: {},
});
