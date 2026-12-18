# Vue Query Nuxt

The published module lives in `packages/vue-query-nuxt`. Read its AGENTS.md before changing the module. The workspace also contains documentation and consumer playgrounds.

## Development

Install the pinned toolchain with `proto install`, then run `pnpm install --frozen-lockfile`. Tool versions live in `.prototools`. Workspace development dependencies use the catalogs in `pnpm-workspace.yaml`. Preserve the published package's peer ranges independently of development pins.

- `moon run vue-query-nuxt:build` prepares Nuxt types, builds the module with tsdown and copies the root README into the package.
- `moon run app:format` formats module TypeScript and tool configs. Check formatting with `moon run app:format-check`.
- `moon run vue-query-nuxt:lint vue-query-nuxt:typecheck` checks module code and tests.
- `moon run vue-query-nuxt:test` runs the Nuxt fixtures and payload tests.
- `moon run app:verify` is the complete GitHub Actions check. Use focused tests locally and check CI on the PR head.

## Releases

For a package change, run `kazix note add` and select `vue-query-nuxt`. Inspect the result with `kazix check` and `kazix release plan`. Kazix maintains the release PR against main. Merging it creates a version tag. The publish workflow checks the tag against the package version, verifies the workspace and publishes a pnpm tarball through npm Trusted Publishing. Confirm the tag workflow and npm version before announcing a release.

For maintenance, issue triage, PRs, modernization and releases, read the [Nestor skill](.agents/skills/nestor/SKILL.md).
