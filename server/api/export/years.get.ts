import { desc, eq, sql } from "drizzle-orm";
import { absences, times } from "../../db/schema";

/** Years in which the user has time or absence entries, newest first. */
export default defineEventHandler(async (event): Promise<number[]> => {
  const { user } = await requireUserSession(event);
  const year = (table: typeof times | typeof absences) =>
    sql<number>`cast(substr(${table.date}, 1, 4) as integer)`.as("year");

  const rows = await db
    .select({ year: year(times) })
    .from(times)
    .where(eq(times.userId, user.id))
    .union(
      db
        .select({ year: year(absences) })
        .from(absences)
        .where(eq(absences.userId, user.id)),
    )
    .orderBy(desc(sql`year`));
  return rows.map((r) => r.year);
});
