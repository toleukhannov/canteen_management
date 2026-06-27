import { NextRequest, NextResponse } from "next/server";
import { getSession, JWTPayload } from "@/lib/auth";
import { Role } from "@prisma/client";
import { hasMinRole } from "@/lib/permissions";

export { hasMinRole };

type RouteHandler = (
  req: NextRequest,
  ctx: { params: Promise<Record<string, string>>; session: JWTPayload }
) => Promise<NextResponse>;

export function withAuth(
  handler: RouteHandler,
  minRole: Role = "COOK"
) {
  return async (
    req: NextRequest,
    ctx: { params: Promise<Record<string, string>> }
  ) => {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!session.isActive) {
      return NextResponse.json({ error: "Account is disabled" }, { status: 403 });
    }

    if (!hasMinRole(session.role, minRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return handler(req, { ...ctx, session });
  };
}
