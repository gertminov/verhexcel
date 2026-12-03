<script setup lang="ts">
import { de } from "@nuxt/ui/locale";
import type { NavigationMenuItem } from "@nuxt/ui";

const { user, loggedIn } = useUserSession();
const navItems = computed<NavigationMenuItem[]>(() =>
  loggedIn.value
    ? [
        { label: "Zeiten", icon: "i-lucide-clock", to: "/times" },
        { label: "Abwesenheit", icon: "i-lucide-calendar-off", to: "/absence" },
        { label: "Export", icon: "i-lucide-file-spreadsheet", to: "/export" },
        { label: "Vorlagen", icon: "i-lucide-stamp", to: "/settings" },
      ]
    : [],
);
</script>
<template>
  <UApp :locale="de" :toaster="{position: 'top-right'}">
    <UHeader :toggle="false" class="hidden lg:flex">
      <template #title>
        <img src="/favicon.svg" alt="" class="size-6" >
        Verhexcel
      </template>
      <UNavigationMenu :items="navItems" />
      <template #right>
      <UserProfile :name="user?.name"/>
      </template>
    </UHeader>
    <div :class="{ 'max-lg:pb-(--bottom-nav-h) max-lg:[&>main]:min-h-[calc(100vh-var(--ui-header-height)-var(--bottom-nav-h))]': navItems.length }">
      <NuxtPage />
    </div>
    <template v-if="navItems.length">
      <UNavigationMenu
        :items="navItems"
        :ui="{
          root: 'justify-around border-t border-default py-2',
          item: 'py-0',
          link: 'flex-col gap-1 px-3',
          linkLeadingIcon: 'size-5',
          linkLabel: 'text-[10px]/3 font-normal',
        }"
        class="fixed inset-x-0 bottom-0 z-50 w-full bg-default pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
      />
    </template>
  </UApp>
</template>
