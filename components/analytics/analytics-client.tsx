"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DishProfitability } from "@/types";

interface Props {
  totalExpenses: number;
  chartData: { week: string; cost: number }[];
  dishProfitability: DishProfitability[];
}

export function AnalyticsClient({ totalExpenses, chartData, dishProfitability }: Props) {
  const profitableDishes = dishProfitability.filter((d) => Number(d.sellingPrice) > 0);
  const totalRevenue = profitableDishes.reduce((s, d) => s + Number(d.sellingPrice), 0);
  const avgMargin =
    profitableDishes.length > 0
      ? profitableDishes.reduce((s, d) => s + Number(d.margin), 0) / profitableDishes.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <p className="text-sm text-[var(--muted-foreground)]">Общие расходы</p>
          <p className="text-2xl font-bold mt-1">{totalExpenses.toLocaleString("ru-RU")} ₸</p>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <p className="text-sm text-[var(--muted-foreground)]">Блюд с ценой продажи</p>
          <p className="text-2xl font-bold mt-1">{profitableDishes.length}</p>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <p className="text-sm text-[var(--muted-foreground)]">Средняя маржа</p>
          <p className="text-2xl font-bold mt-1">{avgMargin.toFixed(1)}%</p>
        </div>
      </div>

      {/* Expense chart */}
      {chartData.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="font-semibold mb-4">Расходы на закупки по неделям (₸)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}к`} />
              <Tooltip formatter={(v) => [`${Number(v).toLocaleString("ru-RU")} ₸`, "Расходы"]} />
              <Bar dataKey="cost" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Dish margin table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <h2 className="font-semibold">Маржинальность блюд</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Блюдо</th>
              <th className="text-left px-4 py-3 font-medium">Категория</th>
              <th className="text-right px-4 py-3 font-medium">Себестоимость (₸)</th>
              <th className="text-right px-4 py-3 font-medium">Цена продажи (₸)</th>
              <th className="text-right px-4 py-3 font-medium">Прибыль (₸)</th>
              <th className="text-right px-4 py-3 font-medium">Маржа %</th>
            </tr>
          </thead>
          <tbody>
            {dishProfitability.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-[var(--muted-foreground)]">
                  Нет блюд с рецептами
                </td>
              </tr>
            ) : (
              dishProfitability.map((dish) => {
                const margin = Number(dish.margin);
                const profit = Number(dish.profit);
                return (
                  <tr key={dish.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition">
                    <td className="px-4 py-3 font-medium">{dish.name}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{dish.category ?? "—"}</td>
                    <td className="px-4 py-3 text-right">{Number(dish.costPrice).toLocaleString("ru-RU", { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3 text-right">
                      {Number(dish.sellingPrice) > 0
                        ? Number(dish.sellingPrice).toLocaleString("ru-RU", { minimumFractionDigits: 2 })
                        : <span className="text-[var(--muted-foreground)]">не задана</span>}
                    </td>
                    <td className={`px-4 py-3 text-right font-medium ${profit > 0 ? "text-green-600" : profit < 0 ? "text-red-600" : "text-[var(--muted-foreground)]"}`}>
                      {Number(dish.sellingPrice) > 0 ? profit.toLocaleString("ru-RU", { minimumFractionDigits: 2 }) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {Number(dish.sellingPrice) > 0 ? (
                        <span className={`font-medium ${margin >= 30 ? "text-green-600" : margin >= 15 ? "text-yellow-600" : "text-red-600"}`}>
                          {margin.toFixed(1)}%
                        </span>
                      ) : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
