import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const list = await db.purchaseList.findUnique({
    where: { id },
    include: {
      menu: { select: { weekStart: true, weekEnd: true } },
      items: {
        include: { ingredient: true },
        orderBy: { ingredient: { name: "asc" } },
      },
    },
  });
  if (!list) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(list);
}, "OWNER");
