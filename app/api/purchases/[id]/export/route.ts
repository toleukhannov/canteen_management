import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { generatePurchaseExcel } from "@/lib/services/excel.service";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const list = await db.purchaseList.findUnique({
    where: { id },
    include: {
      menu: { select: { weekStart: true, weekEnd: true } },
      items: { include: { ingredient: true } },
    },
  });

  if (!list) return NextResponse.json({ error: "Не найдено" }, { status: 404 });

  const buffer = generatePurchaseExcel(list as Parameters<typeof generatePurchaseExcel>[0]);
  const weekStart = new Date(list.menu.weekStart).toLocaleDateString("ru-RU").replace(/\./g, "-");

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="purchases-${weekStart}.xlsx"`,
    },
  });
}, "OWNER");
