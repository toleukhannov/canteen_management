import { Role, MealType } from "@prisma/client";

export type { Role, MealType };

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  pricePerUnit: string;
  createdAt: string;
  updatedAt: string;
}

export interface Dish {
  id: string;
  name: string;
  description?: string;
  category?: string;
  sellingPrice: string;
  isActive: boolean;
  recipe?: Recipe;
}

export interface Recipe {
  id: string;
  dishId: string;
  dish?: Dish;
  servings: number;
  instructions?: string;
  ingredients: RecipeIngredient[];
}

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  ingredientId: string;
  ingredient: Ingredient;
  quantity: string;
}

export interface Menu {
  id: string;
  weekStart: string;
  weekEnd: string;
  createdBy: { name: string };
  createdAt: string;
  items?: MenuItem[];
  purchaseList?: PurchaseList | null;
  _count?: { items: number };
}

export interface MenuItem {
  id: string;
  menuId: string;
  dishId: string;
  dish: Dish;
  dayOfWeek: number;
  mealType: MealType;
  portions: number;
}

export interface PurchaseList {
  id: string;
  menuId: string;
  menu: { weekStart: string; weekEnd: string };
  totalCost: string;
  items: PurchaseItem[];
  _count?: { items: number };
}

export interface PurchaseItem {
  id: string;
  purchaseListId: string;
  ingredientId: string;
  ingredient: Ingredient;
  requiredQuantity: string;
  pricePerUnit: string;
  totalCost: string;
}

export interface DishProfitability {
  id: string;
  name: string;
  category?: string;
  costPrice: string;
  sellingPrice: string;
  profit: string;
  margin: string;
}

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  BREAKFAST: "Завтрак",
  LUNCH: "Обед",
  DINNER: "Ужин",
  SNACK: "Перекус",
};

export const DAY_LABELS: Record<number, string> = {
  1: "Пн",
  2: "Вт",
  3: "Ср",
  4: "Чт",
  5: "Пт",
  6: "Сб",
  7: "Вс",
};

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Администратор",
  OWNER: "Владелец",
  COOK: "Повар",
};
