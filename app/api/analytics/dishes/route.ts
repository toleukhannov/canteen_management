import { NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { getDishProfitability } from "@/lib/services/analytics.service";

export const GET = withAuth(async () => {
  const data = await getDishProfitability();
  return NextResponse.json(data);
}, "OWNER");
