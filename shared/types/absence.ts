import type { absences } from "~~/server/db/schema";
import { z } from "zod";

// Codes match the "Code" column of the Stundenzettel template.
export const absenceTypes = ["U", "UH", "K", "KR", "G"] as const;

export type Absence = typeof absences.$inferSelect;

export const absencesQuery = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
});
export type AbsencesQuery = z.input<typeof absencesQuery>;

// type null removes all absences in the range
export const saveAbsencesBody = z
  .object({
    from: z.iso.date(),
    to: z.iso.date(),
    type: z.enum(absenceTypes).nullable(),
  })
  .refine((b) => b.from <= b.to, "Startdatum darf nicht nach dem Enddatum liegen")
  .refine(
    (b) => Date.parse(b.to) - Date.parse(b.from) <= 366 * 864e5,
    "Zeitraum darf höchstens ein Jahr umfassen",
  );
export type SaveAbsencesBody = z.input<typeof saveAbsencesBody>;

const typeLabels: Record<(typeof absenceTypes)[number], string> = {
    U: "Urlaub",
    UH: "Urlaub ½ Tag",
    K: "Krank",
    KR: "Krank Restzeit",
    G: "Gleittag",
};
export const typeOptions = absenceTypes.map((t) => ({
    value: t,
    label: `${t} – ${typeLabels[t]}`,
}));
