import { asc, eq } from "drizzle-orm";
import { timeTemplates } from "../db/schema";
import type { TimeTemplate } from "#shared/types/time-template.ts";

export default defineEventHandler(async (event): Promise<TimeTemplate[]> => {
  const { user } = await requireUserSession(event);
  return await db
    .select()
    .from(timeTemplates)
    .where(eq(timeTemplates.userId, user.id))
    .orderBy(asc(timeTemplates.id));
});
