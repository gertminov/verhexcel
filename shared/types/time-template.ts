import type { timeTemplates } from "~~/server/db/schema";
import { z } from "zod";

export const weekdays = ["Mo", "Di", "Mi", "Do", "Fr"] as const;
export type Weekday = (typeof weekdays)[number];

export type TimeTemplate = typeof timeTemplates.$inferSelect;

export const saveTimeTemplatesBody = z
  .array(
    z.object({
      days: z.array(z.enum(weekdays)).max(weekdays.length),
      times: z
        .array(
          z
            .object({ start: z.iso.time(), end: z.iso.time() })
            .refine((t) => t.start < t.end, "Start muss vor dem Ende liegen"),
        )
        .min(1)
        .max(50),
    }),
  )
  .max(weekdays.length + 5)
  .refine((templates) => {
    const days = templates.flatMap((t) => t.days);
    return new Set(days).size === days.length;
  }, "Ein Tag darf nur in einer Vorlage vorkommen");
export type SaveTimeTemplatesBody = z.input<typeof saveTimeTemplatesBody>;
