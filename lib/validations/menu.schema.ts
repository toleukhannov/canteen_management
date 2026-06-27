import { z } from "zod";
import { MealType } from "@prisma/client";

export const createMenuSchema = z.object({
  weekStart: z.string().refine((d) => !isNaN(Date.parse(d)), "Некорректная дата"),
});

export const createMenuItemSchema = z.object({
  dishId: z.string().uuid("Некорректный ID блюда"),
  dayOfWeek: z.number().int().min(1).max(7),
  mealType: z.nativeEnum(MealType),
  portions: z.number().int().min(1, "Минимум 1 порция"),
});

export const updateMenuItemSchema = z.object({
  portions: z.number().int().min(1, "Минимум 1 порция"),
});

export type CreateMenuInput = z.infer<typeof createMenuSchema>;
export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
