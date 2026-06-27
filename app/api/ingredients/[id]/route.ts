import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateIngredientSchema } from "@/lib/validations/ingredient.schema";
import { hasMinRole } from "@/lib/rbac";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const ingredient = await db.ingredient.findUnique({ where: { id } });
  if (!ingredient) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(ingredient);
});

export const PATCH = withAuth(async (req: NextRequest, { params, session }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = updateIngredientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  // Only OWNER+ can update price
  if (parsed.data.pricePerUnit !== undefined && !hasMinRole(session.role, "OWNER")) {
    return NextResponse.json({ error: "Нет доступа к изменению цены" }, { status: 403 });
  }

  const ingredient = await db.ingredient.update({ where: { id }, data: parsed.data });
  return NextResponse.json(ingredient);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { id } = await params;
  try {
    await db.ingredient.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Невозможно удалить: ингредиент используется в рецептах" },
      { status: 409 }
    );
  }
});
