import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { createRecipeSchema } from "@/lib/validations/recipe.schema";

export const GET = withAuth(async () => {
  const recipes = await db.recipe.findMany({
    include: {
      dish: true,
      ingredients: { include: { ingredient: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(recipes);
});

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = createRecipeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const existing = await db.recipe.findUnique({ where: { dishId: parsed.data.dishId } });
  if (existing) {
    return NextResponse.json({ error: "Ð ÐµÑ†ÐµÐ¿Ñ‚ Ð´Ð»Ñ ÑÑ‚Ð¾Ð³Ð¾ Ð±Ð»ÑŽÐ´Ð° ÑƒÐ¶Ðµ ÑÑƒÑ‰ÐµÑÑ‚Ð²ÑƒÐµÑ‚" }, { status: 409 });
  }

  const recipe = await db.recipe.create({
    data: parsed.data,
    include: { dish: true, ingredients: { include: { ingredient: true } } },
  });
  return NextResponse.json(recipe, { status: 201 });
});
