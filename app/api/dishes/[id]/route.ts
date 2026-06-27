import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateDishSchema } from "@/lib/validations/dish.schema";
import { hasMinRole } from "@/lib/rbac";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const dish = await db.dish.findUnique({
    where: { id },
    include: { recipe: { include: { ingredients: { include: { ingredient: true } } } } },
  });
  if (!dish) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(dish);
});

export const PATCH = withAuth(async (req: NextRequest, { params, session }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = updateDishSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (parsed.data.sellingPrice !== undefined && !hasMinRole(session.role, "OWNER")) {
    return NextResponse.json({ error: "Нет доступа к изменению цены продажи" }, { status: 403 });
  }

  const dish = await db.dish.update({ where: { id }, data: parsed.data });
  return NextResponse.json(dish);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { id } = await params;
  await db.dish.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
});
