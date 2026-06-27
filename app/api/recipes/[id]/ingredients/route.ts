import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { addRecipeIngredientSchema } from "@/lib/validations/recipe.schema";

export const POST = withAuth(async (req: NextRequest, { params }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = addRecipeIngredientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const ri = await db.recipeIngredient.create({
    data: { recipeId: id, ...parsed.data },
    include: { ingredient: true },
  });
  return NextResponse.json(ri, { status: 201 });
});
