import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { createMenuSchema } from "@/lib/validations/menu.schema";
import { addDays, startOfISOWeek, endOfISOWeek } from "date-fns";

export const GET = withAuth(async () => {
  const menus = await db.menu.findMany({
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { items: true } },
      purchaseList: { select: { id: true, totalCost: true } },
    },
    orderBy: { weekStart: "desc" },
  });
  return NextResponse.json(menus);
});

export const POST = withAuth(async (req: NextRequest, { session }) => {
  const body = await req.json();
  const parsed = createMenuSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const inputDate = new Date(parsed.data.weekStart);
  const weekStart = startOfISOWeek(inputDate);
  const weekEnd = endOfISOWeek(inputDate);

  const existing = await db.menu.findUnique({
    where: { weekStart },
  });
  if (existing) {
    return NextResponse.json(
      { error: "ÐœÐµÐ½ÑŽ Ð½Ð° ÑÑ‚Ñƒ Ð½ÐµÐ´ÐµÐ»ÑŽ ÑƒÐ¶Ðµ ÑÑƒÑ‰ÐµÑÑ‚Ð²ÑƒÐµÑ‚" },
      { status: 409 }
    );
  }

  const menu = await db.menu.create({
    data: {
      weekStart,
      weekEnd,
      createdById: session.userId,
    },
    include: {
      createdBy: { select: { name: true } },
      items: true,
    },
  });
  return NextResponse.json(menu, { status: 201 });
});
