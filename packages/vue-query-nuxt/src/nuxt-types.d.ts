import type { ModuleOptions } from "./runtime/utils.ts"

declare module "@nuxt/schema" {
  interface PublicRuntimeConfig {
    vueQuery: ModuleOptions
  }
}

export {}
