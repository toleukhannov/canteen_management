"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Menu, MenuItem, Dish, MealType, MEAL_TYPE_LABELS, DAY_LABELS, PurchaseList } from "@/types";

const MEAL_ORDER: MealType[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];
const DAYS = [1, 2, 3, 4, 5, 6, 7];

interface Props {
  menu: Menu & { items: MenuItem[]; purchaseList?: PurchaseList | null };
  allDishes: Dish[];
  canGeneratePurchase: boolean;
}

export function MenuWeekClient({ menu, allDishes, canGeneratePurchase }: Props) {
  const [items, setItems] = useState<MenuItem[]>(menu.items ?? []);
  const [purchaseList, setPurchaseList] = useState<PurchaseList | null>(menu.purchaseList ?? null);
  const [showAddForm, setShowAddForm] = useState<{ day: number; meal: MealType } | null>(null);
  const [addForm, setAddForm] = useState({ dishId: "", portions: 1 });
  const [generating, setGenerating] = useState(false);

  const weekStart = new Date(menu.weekStart);
  const weekEnd = new Date(menu.weekEnd);
  const title = `${format(weekStart, "d MMM", { locale: ru })} — ${format(weekEnd, "d MMM yyyy", { locale: ru })}`;

  const getItems = (day: number, meal: MealType) =>
    items.filter((i) => i.dayOfWeek === day && i.mealType === meal);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddForm) return;

    const res = await fetch(`/api/menus/${menu.id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dishId: addForm.dishId,
        dayOfWeek: showAddForm.day,
        mealType: showAddForm.meal,
        portions: addForm.portions,
      }),
    });

    if (!res.ok) { const d = await res.json(); alert(d.error); return; }
    const item: MenuItem = await res.json();
    setItems((prev) => [...prev, item]);
    setShowAddForm(null);
    setAddForm({ dishId: "", portions: 1 });
  };

  const handleRemoveItem = async (itemId: string) => {
    await fetch(`/api/menus/${menu.id}/items/${itemId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleUpdatePortions = async (item: MenuItem, portions: number) => {
    const res = await fetch(`/api/menus/${menu.id}/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ portions }),
    });
    if (res.ok) {
      const updated = await res.json();
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    }
  };

  const handleGeneratePurchase = async () => {
    setGenerating(true);
    const res = await fetch(`/api/menus/${menu.id}/purchase`, { method: "POST" });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error);
      setGenerating(false);
      return;
    }
    const list = await res.json();
    setPurchaseList(list);
    setGenerating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/menu" className="text-sm text-[var(--primary)] hover:underline">← Все меню</Link>
          <h1 className="text-2xl font-bold mt-1">Меню: {title}</h1>
          <p className="text-sm text-[var(--muted-foreground)]">Создал: {menu.createdBy.name}</p>
        </div>
        {canGeneratePurchase && (
          <button
            onClick={handleGeneratePurchase}
            disabled={generating || items.length === 0}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition disabled:opacity-50"
          >
            {generating ? "Генерация..." : "🛒 Сформировать закупку"}
          </button>
        )}
      </div>

      {purchaseList && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-medium text-green-800">Список закупок сформирован</p>
            <p className="text-sm text-green-700">
              Итого: {Number(purchaseList.totalCost).toLocaleString("ru-RU")} ₸ · {purchaseList.items?.length ?? "?"} позиций
            </p>
          </div>
          <Link
            href={`/dashboard/purchases/${purchaseList.id}`}
            className="px-3 py-1.5 bg-green-700 text-white text-sm rounded-lg hover:bg-green-800 transition"
          >
            Открыть →
          </Link>
        </div>
      )}

      {/* Weekly grid */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-28 px-3 py-2 text-left text-sm font-medium text-[var(--muted-foreground)]">Приём</th>
              {DAYS.map((day) => {
                const date = new Date(weekStart);
                date.setDate(date.getDate() + day - 1);
                return (
                  <th key={day} className="px-3 py-2 text-center text-sm font-medium min-w-[140px]">
                    <div>{DAY_LABELS[day]}</div>
                    <div className="text-xs font-normal text-[var(--muted-foreground)]">
                      {format(date, "d MMM", { locale: ru })}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {MEAL_ORDER.map((meal) => (
              <tr key={meal} className="border-t border-[var(--border)]">
                <td className="px-3 py-3 text-sm font-medium text-[var(--muted-foreground)] align-top">
                  {MEAL_TYPE_LABELS[meal]}
                </td>
                {DAYS.map((day) => {
                  const cellItems = getItems(day, meal);
                  return (
                    <td key={day} className="px-2 py-2 align-top border-l border-[var(--border)]">
                      <div className="space-y-1 min-h-[60px]">
                        {cellItems.map((item) => (
                          <div key={item.id} className="bg-blue-50 border border-blue-200 rounded-lg px-2 py-1.5 text-xs">
                            <div className="font-medium text-blue-900 truncate">{item.dish.name}</div>
                            <div className="flex items-center gap-1 mt-1">
                              <input
                                type="number"
                                min="1"
                                value={item.portions}
                                onChange={(e) => handleUpdatePortions(item, Number(e.target.value))}
                                className="w-12 px-1 py-0.5 border border-blue-200 rounded text-xs text-center"
                              />
                              <span className="text-blue-600">порц.</span>
                              <button
                                onClick={() => handleRemoveItem(item.id)}
                                className="ml-auto text-red-400 hover:text-red-600"
                              >✕</button>
                            </div>
                          </div>
                        ))}
                        <button
                          onClick={() => { setShowAddForm({ day, meal }); setAddForm({ dishId: "", portions: 1 }); }}
                          className="w-full text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:bg-blue-50 rounded-lg px-2 py-1 transition border border-dashed border-[var(--border)] hover:border-[var(--primary)]"
                        >
                          + блюдо
                        </button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add dish dialog */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowAddForm(null)}>
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold mb-1">Добавить блюдо</h3>
            <p className="text-sm text-[var(--muted-foreground)] mb-4">
              {DAY_LABELS[showAddForm.day]} · {MEAL_TYPE_LABELS[showAddForm.meal]}
            </p>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="text-sm font-medium block mb-1">Блюдо</label>
                <select
                  required
                  value={addForm.dishId}
                  onChange={(e) => setAddForm({ ...addForm, dishId: e.target.value })}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                >
                  <option value="">Выбрать блюдо...</option>
                  {allDishes.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}{d.category ? ` (${d.category})` : ""}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Количество порций</label>
                <input
                  type="number" min="1" required
                  value={addForm.portions}
                  onChange={(e) => setAddForm({ ...addForm, portions: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddForm(null)} className="px-4 py-2 border border-[var(--border)] rounded-lg text-sm hover:bg-[var(--muted)] transition">Отмена</button>
                <button type="submit" className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">Добавить</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
