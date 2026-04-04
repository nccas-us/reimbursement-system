import { z } from "zod";

export const createRequestSchema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Amount must be a positive number",
    }),
  dateIncurred: z.string().min(1, "Date is required"),
  category: z.enum(["travel", "meals", "supplies", "software", "other"], {
    required_error: "Category is required",
  }),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be under 1000 characters"),
  receiptUrl: z.string().optional(),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
