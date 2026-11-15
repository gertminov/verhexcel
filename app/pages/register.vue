<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui";
import { extractErrorMessage } from "~~/utils/error.ts";

const { fetch } = useUserSession();
const route = useRoute();
const error = ref("");

const fields: AuthFormField[] = [
  { name: "name", type: "text", label: "Name", required: true },
  { name: "email", type: "email", label: "Email", required: true },
  { name: "password", type: "password", label: "Password", required: true },
  {
    name: "invite",
    type: "text",
    label: "Invite code",
    required: true,
    defaultValue: String(route.query.invite ?? ""),
  },
];

async function submit({ data }: FormSubmitEvent<Record<string, unknown>>) {
  error.value = "";
  try {
    await $fetch("/api/register", { method: "POST", body: data });
    await fetch();
    await navigateTo("/times");
  } catch (e) {
    error.value = extractErrorMessage(e);
  }
}
</script>
<template>
  <UMain class="flex items-center justify-center px-4">
    <UPageCard class="w-full max-w-md">
      <UAuthForm
        title="Register"
        :fields="fields"
        :submit="{ label: 'Register' }"
        @submit="submit"
      >
        <template v-if="error" #validation>
          <UAlert color="error" :title="error" />
        </template>
      </UAuthForm>
    </UPageCard>
  </UMain>
</template>
