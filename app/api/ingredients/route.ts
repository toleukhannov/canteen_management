import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { createIngredientSchema } from "@/lib/validations/ingredient.schema";

export const GET = withAuth(async () => {
  const ingredients = await db.ingredient.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(ingredients);
});

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = createIngredientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const ingredient = await db.ingredient.create({ data: parsed.data });
  return NextResponse.json(ingredient, { status: 201 });
});
