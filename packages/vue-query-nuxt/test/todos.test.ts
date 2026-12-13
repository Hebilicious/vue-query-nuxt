import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import { describe, expect, it } from "vite-plus/test"
import { $fetch, setup, useTestContext } from "@nuxt/test-utils/e2e"

const rootDir = fileURLToPath(new URL("./fixtures/todos", import.meta.url))

describe("Vue Query on Nuxt 4", async () => {
  await setup({
    rootDir
  })

  it("typechecks the root Vue Query config in Nuxt's app project", () => {
    const nuxt = useTestContext().nuxt
    if (!nuxt) throw new Error("Expected the Nuxt fixture to be loaded")

    const projectPath = join(nuxt.options.typesDir || nuxt.options.buildDir, "tsconfig.app.json")
    const config = ts.readConfigFile(projectPath, ts.sys.readFile)
    expect(config.error).toBeUndefined()

    const project = ts.parseJsonConfigFileContent(config.config, ts.sys, dirname(projectPath))
    const configPath = join(rootDir, "vue-query.config.ts")
    expect(project.fileNames).toContain(configPath)

    const program = ts.createProgram(project.fileNames, project.options)
    const source = program.getSourceFile(configPath)
    if (!source) throw new Error("Expected the Vue Query config in the TypeScript program")

    expect(program.getSemanticDiagnostics(source)).toEqual([])
  })

  it("renders the todos", async () => {
    expect(useTestContext().nuxt?._version).toMatch(/^4\./)
    const html = await $fetch<string>("/")
    expect(html).toContain("Hello")
    expect(html).toContain("World")
    expect(html).toContain("Configured through the plugin hook")
    const payload = html.match(/<script\b[^>]*data-nuxt-data[^>]*>(.*?)<\/script>/s)?.[1]
    expect(payload).toContain("Query access denied")
    expect(payload).toContain("failureReason")
  })
})
