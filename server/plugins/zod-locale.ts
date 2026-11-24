import { z } from "zod";

export default defineNitroPlugin(() => {
  z.config(z.locales.de());
});
