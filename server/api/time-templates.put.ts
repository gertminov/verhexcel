import { eq } from "drizzle-orm";
import { timeTemplates } from "../db/schema";
import {
  type TimeTemplate,
  saveTimeTemplatesBody,
} from "#shared/types/time-template.ts";

// Replaces all templates of the user.
export default defineEventHandler(async (event): Promise<TimeTemplate[]> => {
  const { user } = await requireUserSession(event);
  const templates = await readValidatedBody(event, saveTimeTemplatesBody.parse);
  const wipe = db.delete(timeTemplates).where(eq(timeTemplates.userId, user.id));
  if (!templates.length) {
    await wipe;
    return [];
  }
  const [, saved] = await db.batch([
    wipe,
    db
      .insert(timeTemplates)
      .values(templates.map((t) => ({ ...t, userId: user.id })))
      .returning(),
  ]);
  return saved;
});
