<script setup lang="ts">
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui";
import { extractErrorMessage } from "~~/utils/error.ts";

const { fetch } = useUserSession();
const error = useState(() => "");

const fields: AuthFormField[] = [
  { name: "email", type: "email", label: "E-Mail", required: true },
  { name: "password", type: "password", label: "Passwort", required: true },
];

async function submit({ data }: FormSubmitEvent<Record<string, unknown>>) {
  error.value = "";
  try {
    await $fetch("/api/login", { method: "POST", body: data });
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
        title="Anmelden"
        :fields="fields"
        :submit="{ label: 'Anmelden' }"
        @submit="submit"
      >
        <template v-if="error" #validation>
          <UAlert color="error" :title="error" />
        </template>
        <template #footer>
          Noch kein Konto?
          <ULink to="/register" class="text-primary">Registrieren</ULink>
        </template>
      </UAuthForm>
    </UPageCard>
  </UMain>
</template>
