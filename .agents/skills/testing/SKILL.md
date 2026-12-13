---
name: testing
description: Exercise Vue Query Nuxt fixtures, generated types and SSR hydration.
---

# Testing

Build with `moon run vue-query-nuxt:build`. From the package directory run `pnpm exec vp test run test/todos-nuxt3.test.ts` for Nuxt 3 or `pnpm exec vp test run test/todos.test.ts` for Nuxt 4. Use `test/queryPayload.test.ts` for dehydration and hydration. Check the rendered page separately from embedded JSON. For browser regressions, check subsequent requests and hydration warnings.
