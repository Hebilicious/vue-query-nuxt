import { resolve as resolvePath } from "node:path"
import { existsSync } from "node:fs"
import {
  addImports,
  addPlugin,
  addTemplate,
  addTypeTemplate,
  createResolver,
  defineNuxtModule,
  useLogger,
} from "@nuxt/kit"
import { defu } from "defu"
import { generateCode, loadFile } from "magicast"
import { transform } from "esbuild"
import type { ModuleOptions } from "./runtime/utils.ts"
import { NAME, configKey, defaults } from "./runtime/utils.ts"

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: NAME,
    configKey,
    compatibility: {
      nuxt: "^3.11.2 || ^4.0.0",
    },
  },
  // Nuxt concatenates array defaults. Apply this one only when omitted.
  defaults: { ...defaults, autoImports: undefined },
  async setup(userOptions, nuxt) {
    const logger = useLogger(NAME)
    const { resolve } = createResolver(import.meta.url)

    logger.info(`Adding ${NAME} module...`)

    // 1. Set up runtime configuration
    userOptions.autoImports ??= defaults.autoImports
    const { configPath, ...runtimeOptions } = userOptions
    nuxt.options.runtimeConfig.public[configKey] = defu(
      nuxt.options.runtimeConfig.public[configKey],
      runtimeOptions,
      {},
    )

    // 2. Add plugin
    addPlugin(resolve("./runtime/plugin"))

    // 3. Add composable
    addImports([
      { name: "defineVueQueryPluginHook", from: resolve("./runtime/composables/defineVueQueryPluginHook") },
    ])

    const filename = "internal.vue-query-plugin-hook.mjs"
    const { rootDir, srcDir } = nuxt.options
    const candidates = configPath
      ? [resolvePath(rootDir, configPath)]
      : [...new Set([rootDir, srcDir].map((dir) => resolvePath(dir, "vue-query.config.ts")))]
    // Nuxt restarts on changes, including the addition of a higher-priority config.
    nuxt.options.watch.push(...candidates)
    const configFile = candidates.find((path) => existsSync(path))
    if (configPath && !configFile) throw new Error(`Vue Query config not found at ${configPath}`)

    // The root config uses app auto-imports even when Nuxt's srcDir is app/.
    nuxt.hook("prepare:types", ({ tsConfig }) => {
      if (!configFile) return
      tsConfig.include ??= []
      tsConfig.include.push(configFile)
    })

    // 4. Write pluginHook() to .nuxt
    addTemplate({
      filename,
      write: true,
      getContents: async () => {
        if (configFile) {
          const file = await loadFile(configFile)
          if (file.exports.pluginHook || file.exports.default) {
            logger.success(`Found ${configFile}`)
            if (!file.exports.pluginHook) file.exports.pluginHook = file.exports.default
            delete file.exports.default
            const { code } = generateCode(file) // We extract it with magicast...
            const shaked = await transform(code, { treeShaking: true, loader: "ts" }) // ...we clean it with esbuild.
            return shaked.code
          } else {
            logger.error(`${configFile} does not export a plugin hook.`)
          }
        }
        return "export function pluginHook() { return { pluginReturn: null, vueQueryPluginOptions: null}}"
      },
    })

    // 4. Augment NuxtApp with the pluginHook return type (for provide)
    addTypeTemplate({
      filename: "types/vue-query-nuxt-advanced.d.ts",
      write: true,
      getContents: () => `
      type PluginHookResult = Awaited<ReturnType<typeof import(".nuxt/${filename}").pluginHook>["pluginReturn"]>

      type AddDollarPrefix<T> = {
        [K in keyof T['provide'] as \`$\${string & K}\`]: T['provide'][K]
      }

      declare module '#app' {
        interface NuxtApp extends AddDollarPrefix<PluginHookResult> {}
      }
      export { }`,
    })

    // 6. Auto Imports tanstack composables
    if (userOptions.autoImports && userOptions.autoImports.length > 0)
      addImports(userOptions.autoImports.map((name) => ({ name, from: "@tanstack/vue-query" })))

    logger.success(`Added ${NAME} module successfully.`)
  },
})
