import { QueryClient } from "@tanstack/vue-query"
import { expect, it } from "vite-plus/test"
import { dehydrateForPayload, hydrateFromPayload } from "../src/runtime/queryPayload"

it("round-trips opted-in query errors without mutating the server cache", async () => {
  const queryKey = ["failed"]
  const server = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } })
  const error = Object.assign(new Error("Query failed"), { statusCode: 403, statusMessage: "Forbidden" })
  await server.prefetchQuery({
    queryKey,
    queryFn: async () => {
      throw error
    },
  })

  expect(dehydrateForPayload(server).queries).toEqual([])
  const payload = dehydrateForPayload(server, { shouldDehydrateQuery: () => true })
  expect(server.getQueryState(queryKey)?.error).toBe(error)

  const client = new QueryClient()
  hydrateFromPayload(client, structuredClone(payload), {
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })

  const state = client.getQueryState(queryKey)
  expect(state?.status).toBe("error")
  expect(state?.error).toBeInstanceOf(Error)
  expect(state?.error).toMatchObject({ message: "Query failed", statusCode: 403, statusMessage: "Forbidden" })
  expect(state?.fetchFailureReason).toBeInstanceOf(Error)
  expect(client.getQueryCache().find({ queryKey })?.options.retry).toBe(false)
})
