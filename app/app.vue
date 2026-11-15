<script setup lang="ts">
import { de } from "@nuxt/ui/locale";
import type { NavigationMenuItem } from "@nuxt/ui";

const { user, loggedIn } = useUserSession();
const navItems = computed<NavigationMenuItem[]>(() =>
  loggedIn.value
    ? [
        { label: "Zeiten", to: "/times" },
        { label: "Abwesenheit", to: "/absence" },
        { label: "Export", to: "/export" },
      ]
    : [],
);
</script>
<template>
  <UApp :locale="de">
    <UHeader>
      <template #title>
        <img src="/favicon.svg" alt="" class="size-6" >
        Verhexcel
      </template>
      <UNavigationMenu :items="navItems" />
      <template #right>{{ user?.name }}</template>
      <template #body>
        <UNavigationMenu :items="navItems" orientation="vertical" class="-mx-2.5" />
      </template>
    </UHeader>
    <NuxtPage />
  </UApp>
</template>
