import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { withAuth } from "@/lib/rbac";
import { updateUserSchema } from "@/lib/validations/user.schema";

export const GET = withAuth(async (_req, { params }) => {
  const { id } = await params;
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
  });
  if (!user) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(user);
}, "ADMIN");

export const PATCH = withAuth(async (req: NextRequest, { params }) => {
  const { id } = await params;
  const body = await req.json();
  const parsed = updateUserSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { password, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (password) data.passwordHash = await bcrypt.hash(password, 12);

  const user = await db.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
  });
  return NextResponse.json(user);
}, "ADMIN");

export const DELETE = withAuth(async (_req, { params }) => {
  const { id } = await params;
  await db.user.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
}, "ADMIN");
