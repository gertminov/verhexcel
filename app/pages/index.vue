<script lang="ts" setup>
const { loggedIn } = useUserSession();
if (loggedIn.value) {
  await navigateTo("/times");
}
</script>

<template>
  <div class="flex min-h-full flex-col items-center justify-center">
    <h1 class="text-center">Welcome to Verhexcel</h1>
    <div class="mt-8 flex flex-col gap-2">
      <OnyxButton class="w-full" label="Login" link="/login" />
      <OnyxButton class="w-full" mode="outline" label="Register" link="/register" />
    </div>
  </div>
</template>
