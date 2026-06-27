import { getDishProfitability } from "@/lib/services/analytics.service";
import { db } from "@/lib/db";
import { AnalyticsClient } from "@/components/analytics/analytics-client";

export default async function AnalyticsPage() {
  const [dishProfitability, totalExpenses, recentPurchases] = await Promise.all([
    getDishProfitability(),
    db.purchaseList.aggregate({ _sum: { totalCost: true } }),
    db.purchaseList.findMany({
      take: 8,
      orderBy: { menu: { weekStart: "asc" } },
      include: { menu: { select: { weekStart: true } } },
    }),
  ]);

  const chartData = recentPurchases.map((p) => ({
    week: new Date(p.menu.weekStart).toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
    cost: Number(p.totalCost),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Аналитика</h1>
      <AnalyticsClient
        totalExpenses={Number(totalExpenses._sum.totalCost ?? 0)}
        chartData={chartData}
        dishProfitability={dishProfitability}
      />
    </div>
  );
}
