<script setup lang="ts">
const { fetch } = useUserSession();
const route = useRoute();
const form = reactive({
  name: "",
  email: "",
  password: "",
  invite: String(route.query.invite ?? ""),
});
const error = ref("");

async function submit() {
  error.value = "";
  try {
    await $fetch("/api/register", { method: "POST", body: form });
    await fetch();
    await navigateTo("/times");
  } catch (e: any) {
    error.value = e.data?.message ?? "Failed";
  }
}
</script>
<template>
  <AuthForm title="Register" :error="error" @submit="submit">
    <OnyxInput v-model="form.name" label="Name" />
    <OnyxInput v-model="form.email" label="Email" type="email" />
    <OnyxInput v-model="form.password" label="Password" type="password" />
    <OnyxInput v-model="form.invite" label="Invite code" />
  </AuthForm>
</template>
