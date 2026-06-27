import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { hasMinRole } from "@/lib/permissions";
import { DishesClient } from "@/components/dishes/dishes-client";

export default async function DishesPage() {
  const session = await getSession();
  const dishes = await db.dish.findMany({
    where: { isActive: true },
    include: { recipe: { include: { ingredients: { include: { ingredient: true } } } } },
    orderBy: { name: "asc" },
  });
  const ingredients = await db.ingredient.findMany({ orderBy: { name: "asc" } });
  const canEditPrice = hasMinRole(session?.role, "OWNER");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Блюда</h1>
      <DishesClient
        initialDishes={JSON.parse(JSON.stringify(dishes))}
        ingredients={JSON.parse(JSON.stringify(ingredients))}
        canEditPrice={canEditPrice}
      />
    </div>
  );
}
