"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { PurchaseList } from "@/types";

interface Props {
  initialLists: PurchaseList[];
}

export function PurchasesClient({ initialLists }: Props) {
  const formatWeek = (start: string, end: string) => {
    const s = format(new Date(start), "d MMM", { locale: ru });
    const e = format(new Date(end), "d MMM yyyy", { locale: ru });
    return `${s} — ${e}`;
  };

  if (initialLists.length === 0) {
    return (
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
        <p className="text-[var(--muted-foreground)]">
          Нет списков закупок. Откройте меню и нажмите «Сформировать закупку».
        </p>
        <Link href="/dashboard/menu" className="mt-3 inline-block text-[var(--primary)] text-sm hover:underline">
          Перейти к меню →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {initialLists.map((list) => (
        <div
          key={list.id}
          className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-4 flex items-center justify-between hover:border-[var(--primary)] transition"
        >
          <Link href={`/dashboard/purchases/${list.id}`} className="flex-1">
            <div className="flex items-center gap-4">
              <div className="text-2xl">🛒</div>
              <div>
                <p className="font-medium">{formatWeek(list.menu.weekStart, list.menu.weekEnd)}</p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {list._count?.items ?? 0} ингредиентов
                </p>
              </div>
              <div className="ml-auto mr-4 text-right">
                <p className="font-semibold text-lg">{Number(list.totalCost).toLocaleString("ru-RU")} ₸</p>
                <p className="text-xs text-[var(--muted-foreground)]">итого</p>
              </div>
            </div>
          </Link>
          <a
            href={`/api/purchases/${list.id}/export`}
            className="px-3 py-1.5 border border-green-300 text-green-700 text-sm rounded-lg hover:bg-green-50 transition"
          >
            ⬇ Excel
          </a>
        </div>
      ))}
    </div>
  );
}
