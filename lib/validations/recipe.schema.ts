import { z } from "zod";

export const createRecipeSchema = z.object({
  dishId: z.string().uuid("Некорректный ID блюда"),
  servings: z.number().int().min(1).default(1),
  instructions: z.string().optional(),
});

export const updateRecipeSchema = z.object({
  servings: z.number().int().min(1).optional(),
  instructions: z.string().optional(),
});

export const addRecipeIngredientSchema = z.object({
  ingredientId: z.string().uuid("Некорректный ID ингредиента"),
  quantity: z.number().positive("Количество должно быть положительным"),
});

export const updateRecipeIngredientSchema = z.object({
  quantity: z.number().positive("Количество должно быть положительным"),
});

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
export type AddRecipeIngredientInput = z.infer<typeof addRecipeIngredientSchema>;
export type UpdateRecipeIngredientInput = z.infer<typeof updateRecipeIngredientSchema>;
