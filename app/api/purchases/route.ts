import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";

export const GET = withAuth(async () => {
  const lists = await db.purchaseList.findMany({
    include: {
      menu: { select: { weekStart: true, weekEnd: true } },
      _count: { select: { items: true } },
    },
    orderBy: { menu: { weekStart: "desc" } },
  });
  return NextResponse.json(lists);
}, "OWNER");
