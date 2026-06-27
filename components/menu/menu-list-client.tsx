"use client";

import { useState } from "react";
import Link from "next/link";
import { startOfISOWeek, endOfISOWeek, format } from "date-fns";
import { ru } from "date-fns/locale";
import { Menu } from "@/types";

interface Props {
  initialMenus: Menu[];
}

export function MenuListClient({ initialMenus }: Props) {
  const [menus, setMenus] = useState<Menu[]>(initialMenus);
  const [showForm, setShowForm] = useState(false);
  const [weekStart, setWeekStart] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    const res = await fetch("/api/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekStart }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      setCreating(false);
      return;
    }

    setMenus((prev) => [data, ...prev]);
    setShowForm(false);
    setWeekStart("");
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить меню и все его позиции?")) return;
    await fetch(`/api/menus/${id}`, { method: "DELETE" });
    setMenus((prev) => prev.filter((m) => m.id !== id));
  };

  const formatWeek = (start: string, end: string) => {
    const s = format(new Date(start), "d MMM", { locale: ru });
    const e = format(new Date(end), "d MMM yyyy", { locale: ru });
    return `${s} — ${e}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          + Новое меню
        </button>
      </div>

      {showForm && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="font-semibold mb-3">Создать меню на неделю</h3>
          <form onSubmit={handleCreate} className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium block mb-1">
                Любой день недели (неделя определяется автоматически)
              </label>
              <input
                type="date"
                required
                value={weekStart}
                onChange={(e) => setWeekStart(e.target.value)}
                className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-[var(--border)] rounded-lg text-sm hover:bg-[var(--muted)] transition"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {creating ? "Создание..." : "Создать"}
            </button>
          </form>
        </div>
      )}

      {menus.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <p className="text-[var(--muted-foreground)]">Меню ещё нет. Создайте первое!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {menus.map((menu) => (
            <div
              key={menu.id}
              className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-4 flex items-center justify-between hover:border-[var(--primary)] transition"
            >
              <Link href={`/dashboard/menu/${menu.id}`} className="flex-1">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">📅</div>
                  <div>
                    <p className="font-medium">{formatWeek(menu.weekStart, menu.weekEnd)}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      {menu._count?.items ?? 0} позиций
                      {menu.createdBy && ` · Создал ${menu.createdBy.name}`}
                    </p>
                  </div>
                  {menu.purchaseList && (
                    <span className="ml-4 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      Закупка: {Number(menu.purchaseList.totalCost).toLocaleString("ru-RU")} ₸
                    </span>
                  )}
                </div>
              </Link>
              <button
                onClick={() => handleDelete(menu.id)}
                className="ml-4 text-xs px-3 py-1.5 border border-red-200 text-red-600 rounded-md hover:bg-red-50 transition"
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
