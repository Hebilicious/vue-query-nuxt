<script setup lang="ts">
const requestFetch = useRequestFetch()
const { $vueQueryFixture } = useNuxtApp()
const { data, suspense } = useQuery({
  queryKey: ["todos"],
  queryFn: () => $fetch("/api/todos"),
})

const failed = useQuery({
  queryKey: ["failed"],
  queryFn: () => requestFetch("/api/failed"),
  retry: false,
  retryOnMount: false,
})

onServerPrefetch(async () => {
  await Promise.allSettled([suspense(), failed.suspense()])
})
</script>

<template>
  <p>{{ $vueQueryFixture }}</p>
  <p>{{ failed.error.value?.message }}</p>
  <pre>
    {{ data }}
  </pre>
</template>
