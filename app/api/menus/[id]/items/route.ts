import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { createMenuItemSchema } from "@/lib/validations/menu.schema";

export const POST = withAuth(async (req: NextRequest, { params }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = createMenuItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const item = await db.menuItem.create({
    data: { menuId: id, ...parsed.data },
    include: { dish: true },
  });
  return NextResponse.json(item, { status: 201 });
});
