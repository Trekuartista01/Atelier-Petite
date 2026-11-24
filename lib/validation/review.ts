import { z } from "zod";
import { sq } from "@/content/sq";

const v = sq.validation;

/** Customer review (reused server-side in Milestone 2). */
export const reviewSchema = z.object({
  rating: z.number({ error: sq.reviews.form.ratingRequired }).int().min(1, { error: sq.reviews.form.ratingRequired }).max(5),
  title: z.string().trim().max(80, { error: v.tooLong }),
  body: z.string().trim().min(10, { error: v.messageMin }).max(1500, { error: v.tooLong }),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
