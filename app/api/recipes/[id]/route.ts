import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateRecipeSchema } from "@/lib/validations/recipe.schema";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const recipe = await db.recipe.findUnique({
    where: { id },
    include: { dish: true, ingredients: { include: { ingredient: true } } },
  });
  if (!recipe) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(recipe);
});

export const PATCH = withAuth(async (req: NextRequest, { params }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = updateRecipeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const recipe = await db.recipe.update({
    where: { id },
    data: parsed.data,
    include: { dish: true, ingredients: { include: { ingredient: true } } },
  });
  return NextResponse.json(recipe);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { id } = await params;
  await db.recipe.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
