import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { createDishSchema } from "@/lib/validations/dish.schema";

export const GET = withAuth(async () => {
  const dishes = await db.dish.findMany({
    where: { isActive: true },
    include: { recipe: { include: { ingredients: { include: { ingredient: true } } } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(dishes);
});

export const POST = withAuth(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = createDishSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const dish = await db.dish.create({ data: parsed.data });
  return NextResponse.json(dish, { status: 201 });
});
