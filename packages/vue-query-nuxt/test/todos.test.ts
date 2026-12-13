import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vite-plus/test"
import { $fetch, setup, useTestContext } from "@nuxt/test-utils/e2e"

describe("Vue Query on Nuxt 4", async () => {
  await setup({
    rootDir: fileURLToPath(new URL("./fixtures/todos", import.meta.url))
  })

  it("renders the todos", async () => {
    expect(useTestContext().nuxt?._version).toMatch(/^4\./)
    const html = await $fetch<string>("/")
    expect(html).toContain("Hello")
    expect(html).toContain("World")
    expect(html).toContain("Configured through the plugin hook")
  })
})
