import { NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { generatePurchaseList } from "@/lib/services/purchase.service";

export const POST = withAuth(async (_req, { params }) => {
  const { id } = await params;
  try {
    const list = await generatePurchaseList(id);
    return NextResponse.json(list, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка генерации закупок";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}, "OWNER");
