import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const menu = await db.menu.findUnique({
    where: { id },
    include: {
      createdBy: { select: { name: true } },
      items: {
        include: {
          dish: {
            include: { recipe: { include: { ingredients: { include: { ingredient: true } } } } },
          },
        },
        orderBy: [{ dayOfWeek: "asc" }, { mealType: "asc" }],
      },
      purchaseList: {
        include: { items: { include: { ingredient: true } } },
      },
    },
  });
  if (!menu) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(menu);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { id } = await params;
  await db.menu.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
