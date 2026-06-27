"use client";

import { useState } from "react";
import { Ingredient } from "@/types";

interface Props {
  initialIngredients: Ingredient[];
  canEditPrice: boolean;
}

export function IngredientsClient({ initialIngredients, canEditPrice }: Props) {
  const [ingredients, setIngredients] = useState<Ingredient[]>(initialIngredients);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", unit: "", pricePerUnit: 0 });
  const [search, setSearch] = useState("");

  const filtered = ingredients.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({ name: "", unit: "", pricePerUnit: 0 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/ingredients/${editingId}` : "/api/ingredients";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }

    const saved: Ingredient = await res.json();

    if (editingId) {
      setIngredients((prev) => prev.map((i) => (i.id === editingId ? saved : i)));
    } else {
      setIngredients((prev) => [...prev, saved].sort((a, b) => a.name.localeCompare(b.name)));
    }
    resetForm();
  };

  const handleEdit = (ingredient: Ingredient) => {
    setForm({
      name: ingredient.name,
      unit: ingredient.unit,
      pricePerUnit: Number(ingredient.pricePerUnit),
    });
    setEditingId(ingredient.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить ингредиент?")) return;
    const res = await fetch(`/api/ingredients/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Поиск ингредиента..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          + Добавить
        </button>
      </div>

      {showForm && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="font-semibold mb-4">{editingId ? "Редактировать" : "Новый ингредиент"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Название</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Ед. изм.</label>
              <input
                required
                placeholder="кг, г, л, шт"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Цена за ед. (₸) {!canEditPrice && <span className="text-[var(--muted-foreground)]">(нет доступа)</span>}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                disabled={!canEditPrice}
                value={form.pricePerUnit}
                onChange={(e) => setForm({ ...form, pricePerUnit: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:bg-[var(--muted)] disabled:cursor-not-allowed"
              />
            </div>
            <div className="col-span-3 flex gap-2 justify-end">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-[var(--border)] rounded-lg text-sm hover:bg-[var(--muted)] transition"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
              >
                {editingId ? "Сохранить" : "Создать"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Название</th>
              <th className="text-left px-4 py-3 font-medium">Ед. изм.</th>
              <th className="text-right px-4 py-3 font-medium">Цена за ед. (₸)</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-[var(--muted-foreground)]">
                  {search ? "Ничего не найдено" : "Ингредиентов ещё нет"}
                </td>
              </tr>
            ) : (
              filtered.map((ingredient) => (
                <tr key={ingredient.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition">
                  <td className="px-4 py-3 font-medium">{ingredient.name}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{ingredient.unit}</td>
                  <td className="px-4 py-3 text-right">
                    {Number(ingredient.pricePerUnit) > 0
                      ? Number(ingredient.pricePerUnit).toLocaleString("ru-RU", { minimumFractionDigits: 2 })
                      : <span className="text-[var(--muted-foreground)]">—</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => handleEdit(ingredient)}
                        className="text-xs px-3 py-1 border border-[var(--border)] rounded-md hover:bg-[var(--muted)] transition"
                      >
                        Изм.
                      </button>
                      <button
                        onClick={() => handleDelete(ingredient.id)}
                        className="text-xs px-3 py-1 border border-red-200 text-red-600 rounded-md hover:bg-red-50 transition"
                      >
                        Удал.
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
