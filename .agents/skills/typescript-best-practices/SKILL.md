---
name: typescript-best-practices
description: Check TypeScript contracts for this Nuxt module and its consumer apps.
---

# Typescript Best Practices

Use type-only imports for Vue Query and Nuxt contracts. Keep public options compatible with the minimum supported peer. Validate unknown payload fields before narrowing. Run `moon run vue-query-nuxt:typecheck`. For consumer auto-import changes, check the generated Nuxt app project as well as the module types.
