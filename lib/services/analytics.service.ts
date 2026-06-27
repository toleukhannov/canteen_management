import { db } from "@/lib/db";

export async function getExpensesForPeriod(from: Date, to: Date) {
  const lists = await db.purchaseList.findMany({
    where: {
      menu: {
        weekStart: { gte: from, lte: to },
      },
    },
    include: {
      menu: { select: { weekStart: true } },
      items: { include: { ingredient: true } },
    },
    orderBy: { menu: { weekStart: "asc" } },
  });

  const totalExpenses = lists.reduce((sum, l) => sum + Number(l.totalCost), 0);

  return { lists, totalExpenses };
}

export async function getDishProfitability() {
  const dishes = await db.dish.findMany({
    where: { isActive: true },
    include: {
      recipe: {
        include: {
          ingredients: {
            include: { ingredient: true },
          },
        },
      },
    },
  });

  return dishes.map((dish) => {
    let costPrice = 0;

    if (dish.recipe) {
      for (const ri of dish.recipe.ingredients) {
        costPrice += Number(ri.quantity) * Number(ri.ingredient.pricePerUnit);
      }
      if (dish.recipe.servings > 1) {
        costPrice = costPrice / dish.recipe.servings;
      }
    }

    const sellingPrice = Number(dish.sellingPrice);
    const profit = sellingPrice - costPrice;
    const margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;

    return {
      id: dish.id,
      name: dish.name,
      category: dish.category ?? undefined,
      costPrice: costPrice.toFixed(2),
      sellingPrice: sellingPrice.toFixed(2),
      profit: profit.toFixed(2),
      margin: margin.toFixed(1),
    };
  });
}
