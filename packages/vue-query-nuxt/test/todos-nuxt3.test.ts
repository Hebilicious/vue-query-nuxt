import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vite-plus/test"
import { $fetch, setup, useTestContext } from "@nuxt/test-utils/e2e"

describe("Vue Query on Nuxt 3", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/todos-nuxt3", import.meta.url))
  })

  it("renders the todos", async () => {
    expect(useTestContext().nuxt?._version).toMatch(/^3\./)
    const html = await $fetch<string>("/")
    expect(html).toContain("Custom query config")
    expect(html).not.toContain("config/queries.ts")
    expect(html).toContain("Hello")
    expect(html).toContain("World")
  })
})
