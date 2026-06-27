import { db } from "@/lib/db";

export async function generatePurchaseList(menuId: string) {
  const menu = await db.menu.findUnique({
    where: { id: menuId },
    include: {
      items: {
        include: {
          dish: {
            include: {
              recipe: {
                include: {
                  ingredients: {
                    include: { ingredient: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!menu) throw new Error("Меню не найдено");

  // Aggregate quantity for each ingredient using plain numbers
  const ingredientMap = new Map<
    string,
    {
      ingredient: { id: string; name: string; unit: string; pricePerUnit: { toString(): string } };
      totalQty: number;
    }
  >();

  for (const item of menu.items) {
    const recipe = item.dish.recipe;
    if (!recipe) continue;

    for (const ri of recipe.ingredients) {
      const qty = Number(ri.quantity);
      const scaled = (qty * item.portions) / recipe.servings;

      const existing = ingredientMap.get(ri.ingredientId);
      if (existing) {
        existing.totalQty += scaled;
      } else {
        ingredientMap.set(ri.ingredientId, {
          ingredient: ri.ingredient,
          totalQty: scaled,
        });
      }
    }
  }

  // Delete old list if exists
  await db.purchaseList.deleteMany({ where: { menuId } });

  let totalCost = 0;
  const items = Array.from(ingredientMap.values()).map(({ ingredient, totalQty }) => {
    const price = Number(ingredient.pricePerUnit.toString());
    const itemTotal = parseFloat((totalQty * price).toFixed(2));
    totalCost += itemTotal;

    return {
      ingredientId: ingredient.id,
      requiredQuantity: parseFloat(totalQty.toFixed(3)),
      pricePerUnit: price,
      totalCost: itemTotal,
    };
  });

  return db.purchaseList.create({
    data: {
      menuId,
      totalCost: parseFloat(totalCost.toFixed(2)),
      items: { create: items },
    },
    include: {
      items: { include: { ingredient: true } },
    },
  });
}
