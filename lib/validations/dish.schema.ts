import { z } from "zod";

export const createDishSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
  description: z.string().optional(),
  category: z.string().optional(),
  sellingPrice: z.number().min(0).default(0),
});

export const updateDishSchema = createDishSchema.partial();

export type CreateDishInput = z.infer<typeof createDishSchema>;
export type UpdateDishInput = z.infer<typeof updateDishSchema>;
