<script setup lang="ts">
const { $vueQueryFixture } = useNuxtApp()
const { data, suspense } = useQuery({
  queryKey: ["todos"],
  queryFn: () => $fetch("/api/todos")
})

onServerPrefetch(async () => {
  await suspense()
})
</script>

<template>
  <p>{{ $vueQueryFixture }}</p>
  <pre>
    {{ data }}
  </pre>
</template>
