import { dehydrate, hydrate } from "@tanstack/vue-query"
import type { DehydratedState, DehydrateOptions, HydrateOptions, QueryClient } from "@tanstack/vue-query"

interface PayloadError {
  name: string
  message: string
  statusCode?: number
  statusMessage?: string
}

type PayloadQuery = DehydratedState["queries"][number] & {
  error?: PayloadError
  failureReason?: PayloadError
}

type QueryPayload = Omit<DehydratedState, "queries"> & { queries: PayloadQuery[] }

function encodeError(error: Error): PayloadError {
  const result: PayloadError = { name: error.name, message: error.message }
  if ("statusCode" in error && typeof error.statusCode === "number") result.statusCode = error.statusCode
  if ("statusMessage" in error && typeof error.statusMessage === "string")
    result.statusMessage = error.statusMessage
  return result
}

function decodeError({ message, ...properties }: PayloadError): Error {
  return Object.assign(new Error(message), properties)
}

export function dehydrateForPayload(client: QueryClient, options?: DehydrateOptions): QueryPayload {
  const payload = dehydrate(client, options)
  return {
    ...payload,
    queries: payload.queries.map((query) => {
      const { error, fetchFailureReason } = query.state
      if (!(error instanceof Error) && !(fetchFailureReason instanceof Error)) return query

      // Older Vue Query v5 versions return the live query state from dehydrate.
      const encoded: PayloadQuery = { ...query, state: { ...query.state } }
      if (error instanceof Error) {
        encoded.error = encodeError(error)
        encoded.state.error = null
      }
      if (fetchFailureReason instanceof Error) {
        encoded.failureReason = encodeError(fetchFailureReason)
        encoded.state.fetchFailureReason = null
      }
      return encoded
    }),
  }
}

export function hydrateFromPayload(client: QueryClient, payload: QueryPayload, options?: HydrateOptions) {
  hydrate(
    client,
    {
      ...payload,
      queries: payload.queries.map(({ error, failureReason, ...query }) => {
        if (!error && !failureReason) return query

        return {
          ...query,
          state: {
            ...query.state,
            error: error ? decodeError(error) : query.state.error,
            fetchFailureReason: failureReason ? decodeError(failureReason) : query.state.fetchFailureReason,
          },
        }
      }),
    },
    options,
  )
}
