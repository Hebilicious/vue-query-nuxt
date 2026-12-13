import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query"
import { dehydrateForPayload, hydrateFromPayload } from "./queryPayload"
import { getVueQueryOptions } from "./utils"
import { pluginHook } from "#build/internal.vue-query-plugin-hook"
import { defineNuxtPlugin, useRuntimeConfig, useState } from "#app"

export default defineNuxtPlugin((nuxt) => {
  const { stateKey, queryClientOptions, vueQueryPluginOptions } = getVueQueryOptions(useRuntimeConfig())
  const vueQueryState = useState<ReturnType<typeof dehydrateForPayload> | null>(stateKey)
  const queryClient = new QueryClient(queryClientOptions)

  // The plugin hook is replaced by the user provided vue-query.config.ts and allow advanced modifications
  const {
    pluginReturn,
    vueQueryPluginOptions: hookOptions,
    dehydrateOptions,
    hydrateOptions,
  } = pluginHook({ queryClient, nuxt })

  nuxt.vueApp.use(VueQueryPlugin, { queryClient, ...vueQueryPluginOptions, ...hookOptions })

  if (import.meta.server) {
    nuxt.hooks.hook("app:rendered", () => {
      vueQueryState.value = dehydrateForPayload(queryClient, dehydrateOptions)
    })
  }

  if (import.meta.client && vueQueryState.value)
    hydrateFromPayload(queryClient, vueQueryState.value, hydrateOptions)

  return pluginReturn
})
