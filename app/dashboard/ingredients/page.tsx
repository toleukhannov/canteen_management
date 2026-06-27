import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { hasMinRole } from "@/lib/permissions";
import { IngredientsClient } from "@/components/ingredients/ingredients-client";

export default async function IngredientsPage() {
  const session = await getSession();
  const ingredients = await db.ingredient.findMany({ orderBy: { name: "asc" } });
  const canEditPrice = hasMinRole(session?.role, "OWNER");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ингредиенты</h1>
      </div>
      <IngredientsClient
        initialIngredients={JSON.parse(JSON.stringify(ingredients))}
        canEditPrice={canEditPrice}
      />
    </div>
  );
}
