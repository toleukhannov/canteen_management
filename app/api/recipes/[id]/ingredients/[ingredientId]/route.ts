import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateRecipeIngredientSchema } from "@/lib/validations/recipe.schema";

export const PATCH = withAuth(async (req: NextRequest, { params }) => {
  const { ingredientId } = await params;
  const body = await req.json();
  const parsed = updateRecipeIngredientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const ri = await db.recipeIngredient.update({
    where: { id: ingredientId },
    data: parsed.data,
    include: { ingredient: true },
  });
  return NextResponse.json(ri);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { ingredientId } = await params;
  await db.recipeIngredient.delete({ where: { id: ingredientId } });
  return NextResponse.json({ ok: true });
});
