# ⚗️ Vue Query Nuxt

[![CI](https://github.com/Hebilicious/vue-query-nuxt/actions/workflows/ci.yaml/badge.svg)](https://github.com/Hebilicious/vue-query-nuxt/actions/workflows/ci.yaml)
[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[npm-version-src]: https://img.shields.io/npm/v/@hebilicious/vue-query-nuxt
[npm-version-href]: https://npmjs.com/package/@hebilicious/vue-query-nuxt
[npm-downloads-src]: https://img.shields.io/npm/dm/@hebilicious/vue-query-nuxt
[npm-downloads-href]: https://npmjs.com/package/@hebilicious/vue-query-nuxt

Vue Query Nuxt sets up TanStack Vue Query with composable auto-imports and server-to-client cache hydration.

## Compatibility

| Module version | Nuxt | TanStack Vue Query |
| --- | --- | --- |
| `0.4.0` | `^3.11.2` or `^4.0.0` | `^5.4.3` |
| `0.3.0` | `^3.8.0` | `^5.4.3` |

`^5.4.3` means Vue Query 5.4.3 or newer within v5. Use a Node.js version
supported by your Nuxt version. Module `0.4.0` requires Node.js
`^20.19.0 || >=22.12.0`.

## How to use

### 1. Install the module and its Vue Query peer

```bash
npm install @hebilicious/vue-query-nuxt "@tanstack/vue-query@^5.4.3"
```

See the [Vue Query v5 guide](https://tanstack.com/query/v5/docs/framework/vue/quick-start).

### 2. Register the module

In `nuxt.config.ts`

```ts
export default defineNuxtConfig({
  modules: ["@hebilicious/vue-query-nuxt"]
})
```

### 3. Fetch data in a Vue component

```html
<script setup lang="ts">
// Access QueryClient instance
const queryClient = useQueryClient()

// Query
const { isLoading, isError, data, suspense, error } = useQuery({
  queryKey: ['todos'],
  queryFn: () => $fetch("/api/todos"),
})

// Wait for the query during server rendering.
onServerPrefetch(suspense)

// Mutation
const { mutate } = useMutation({
  mutationFn: (newTodo: { id: number, title: string }) =>
    $fetch("/api/todos", { method: "POST", body: newTodo }),
  onSuccess: () => {
    // Invalidate and refetch
    queryClient.invalidateQueries({ queryKey: ['todos'] })
  },
})

function onButtonClick() {
   mutate({
    id: Date.now(),
    title: 'Do Laundry',
  })
}
</script>

<template>
  <span v-if="isLoading">Loading...</span>
  <span v-else-if="isError">Error: {{ error?.message }}</span>
  <ul v-else>
    <li v-for="todo in data" :key="todo.id">{{ todo.title }}</li>
  </ul>
  <button @click="onButtonClick">Add Todo</button>
</template>
```

#### Wait for data during page navigation

`onServerPrefetch(suspense)` waits during SSR only. To keep the previous page
visible until an enabled query settles, replace that line with `await suspense()`
at the end of the page’s `<script setup>`. This also waits during SSR.
Place `<NuxtLoadingIndicator />` alongside `<NuxtPage />` in the app template
for navigation progress. Fast or cached queries may finish before it appears.
Background refetches use the query’s `isFetching` state.

#### Fetch data in route middleware

Capture the client and request fetcher **before the first await**, including
before any asynchronous authentication checks. Use `fetchQuery` for a one-off
request. A page can reuse the result with the same query key.

```ts
export default defineNuxtRouteMiddleware(async () => {
  const client = useQueryClient()
  const requestFetch = useRequestFetch()
  await client.fetchQuery({
    queryKey: ["profile"],
    queryFn: () => requestFetch("/api/profile"),
  })
})
```

If you limit auto-imports, include `useQueryClient` or import it from
`@tanstack/vue-query`. Keep reactive `useQuery` calls in component setup.

### 4. Advanced configuration

You can specify the options under the vueQuery key in your nuxt.config.ts file.
Everything is typed.

In `nuxt.config.ts`

```ts
export default defineNuxtConfig({
  modules: ["@hebilicious/vue-query-nuxt"],
  vueQuery: {
    // useState key used by nuxt for the vue query state.
    stateKey: "vue-query-nuxt", // default
    // If you only want to import some functions, specify them here.
    // You can pass false or an empty array to disable this feature.
    // default: ["useQuery", "useQueries", "useInfiniteQuery", "useMutation", "useIsFetching", "useIsMutating", "useQueryClient"]
    autoImports: ["useQuery"],
    // Pass the vue query client options here ...
    queryClientOptions: {
      defaultOptions: { queries: { staleTime: 5000 } } // default
    },
    // Pass the vue query plugin options here ....
    vueQueryPluginOptions: {
      enableDevtoolsV6Plugin: true, // enable integrate with the official vue devtools
    }
  }
})
```

The module looks for `vue-query.config.ts` in the project root first, then in
Nuxt’s `srcDir` (typically `app/` on Nuxt 4). To choose a different file, set
`vueQuery: { configPath: "config/queries.ts" }` in your Nuxt config. An explicit
path is absolute or relative to the project root and must exist.

For example, provide the module’s client as `useNuxtApp().$queryClient`
from `vue-query.config.ts`.

```ts
export default defineVueQueryPluginHook(({ queryClient }) => ({
  pluginReturn: { provide: { queryClient } },
}))
```

### Retain failed queries during hydration

Vue Query dehydrates successful queries by default. To retain a failed query
during hydration, opt that query into dehydration in `vue-query.config.ts`:

```ts
export default defineVueQueryPluginHook(() => ({
  pluginReturn: undefined,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === "success" ||
      (query.state.status === "error" && query.queryKey[0] === "profile"),
  },
}))
```

Set `retryOnMount: false` on that query if the client should keep the error on
mount. The hook also accepts Vue Query's `hydrateOptions` for client hydration.
Selected errors send their name, message, and HTTP status fields to the browser.

## 📦 Contributing

Contributions, issues and feature requests are welcome!

Install the pinned tools with `proto install`, then run `pnpm install`. Run
`moon run vue-query-nuxt:build` before using a workspace playground, or
`moon run app:verify` to lint, type-check, build, and test against Nuxt 3 and 4.

Add a release note with `kazix note add`. Kazix opens the release PR from
`main` and creates the version tag after that PR merges. The tag triggers
the npm publish workflow through Trusted Publishing.
