import { z } from "zod";

export const createIngredientSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
  unit: z.string().min(1, "Единица измерения обязательна"),
  pricePerUnit: z.number().min(0).default(0),
});

export const updateIngredientSchema = createIngredientSchema.partial();

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;
