import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { getExpensesForPeriod } from "@/lib/services/analytics.service";

export const GET = withAuth(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const from = new Date(searchParams.get("from") ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
  const to = new Date(searchParams.get("to") ?? new Date().toISOString());

  const data = await getExpensesForPeriod(from, to);
  return NextResponse.json(data);
}, "OWNER");
