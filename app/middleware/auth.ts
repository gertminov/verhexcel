export default defineNuxtRouteMiddleware((_) => {
  const { loggedIn } = useUserSession();
  if (!loggedIn.value) return navigateTo("/login");
});
