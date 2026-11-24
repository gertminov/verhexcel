import { eq } from "drizzle-orm";
import { z } from "zod";
import { users } from "../db/schema";

const body = z.object({ email: z.email(), password: z.string().min(8) });

export default defineEventHandler(async (event) => {
  const { email, password } = await readValidatedBody(event, body.parse);
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !(await verifyPassword(user.password, password))) {
    throw createError({ statusCode: 401, message: "E-Mail oder Passwort falsch" });
  }
  await setUserSession(event, {
    user: { id: user.id, name: user.name, email: user.email },
  });
  return {};
});
