<script setup lang="ts">
const { data, suspense } = useQuery({
  queryKey: ["todos"],
  queryFn: () => $fetch("/api/todos"),
})

const profile = useQueryClient().getQueryData<{ name: string }>(["profile"])
await suspense()
</script>

<template>
  <p>{{ profile?.name }}</p>
  <p>{{ $configSource }}</p>
  <pre>
    {{ data }}
  </pre>
</template>
