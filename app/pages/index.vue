<script lang="ts" setup>
const { loggedIn } = useUserSession();
if (loggedIn.value) {
  await navigateTo("/times");
}
</script>

<template>
  <UMain class="flex flex-col items-center justify-center">
    <h1 class="text-center text-3xl font-semibold">Willkommen bei Verhexcel</h1>
    <div class="mt-8 flex flex-col gap-2">
      <UButton block label="Anmelden" to="/login" />
      <UButton block variant="outline" label="Registrieren" to="/register" />
    </div>
  </UMain>
</template>
