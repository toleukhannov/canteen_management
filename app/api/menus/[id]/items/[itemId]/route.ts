import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateMenuItemSchema } from "@/lib/validations/menu.schema";

export const PATCH = withAuth(async (req: NextRequest, { params }) => {
  const { itemId } = await params;
  const body = await req.json();
  const parsed = updateMenuItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const item = await db.menuItem.update({
    where: { id: itemId },
    data: parsed.data,
    include: { dish: true },
  });
  return NextResponse.json(item);
});

export const DELETE = withAuth(async (_req, { params }) => {
  const { itemId } = await params;
  await db.menuItem.delete({ where: { id: itemId } });
  return NextResponse.json({ ok: true });
});
