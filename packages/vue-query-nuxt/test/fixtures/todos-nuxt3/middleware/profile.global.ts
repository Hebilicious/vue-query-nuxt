export default defineNuxtRouteMiddleware(async () => {
  const client = useQueryClient()
  const requestFetch = useRequestFetch()
  await client.fetchQuery({
    queryKey: ["profile"],
    queryFn: () => requestFetch("/api/profile"),
  })
})
