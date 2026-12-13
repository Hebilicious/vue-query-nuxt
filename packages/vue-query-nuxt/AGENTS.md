# @hebilicious/vue-query-nuxt

## Module and runtime

Use Nuxt Kit in `src/module.ts` to register imports, templates and the runtime plugin. Resolve runtime files with `createResolver(import.meta.url)`. Keep build-only configuration such as filesystem paths out of public runtime config.

Declare options and defaults in `src/runtime/utils.ts`. Nuxt concatenates array defaults, so apply the default composable list only when the user omits it. Keep existing root configs working on Nuxt 3 and 4.

The app plugin uses `#app` and creates a QueryClient per Nuxt app. Preserve request isolation. Treat fields serialized into the SSR payload as public. Keep the virtual hook signature and the generated hook in sync.

## Verification

Run `moon run vue-query-nuxt:prepare` to generate Nuxt types and `moon run vue-query-nuxt:build` before testing consumers. The fixtures import the built package. Exercise Nuxt 3 in `test/fixtures/todos-nuxt3` and Nuxt 4 in `test/fixtures/todos`. Check rendered HTML, generated declarations or payload round trips as appropriate.

Run `moon run vue-query-nuxt:typecheck vue-query-nuxt:test` for module changes. Keep the ESM and CommonJS entry points usable and test the minimum supported Vue Query version when changing runtime APIs.
