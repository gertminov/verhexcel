import { setTimeout } from "node:timers/promises";

export default defineEventHandler(async (event) => {
  if (import.meta.dev && event.path.startsWith("/api")) await setTimeout(1000);
});
