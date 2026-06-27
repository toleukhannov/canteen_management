"use client";

import { useState } from "react";
import { Dish, Ingredient, Recipe } from "@/types";

interface Props {
  initialDishes: Dish[];
  ingredients: Ingredient[];
  canEditPrice: boolean;
}

type DishWithRecipe = Dish & { recipe?: Recipe };

export function DishesClient({ initialDishes, ingredients, canEditPrice }: Props) {
  const [dishes, setDishes] = useState<DishWithRecipe[]>(initialDishes);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDish, setSelectedDish] = useState<DishWithRecipe | null>(null);
  const [form, setForm] = useState({ name: "", description: "", category: "", sellingPrice: 0 });
  const [search, setSearch] = useState("");

  // Recipe ingredient form
  const [riForm, setRiForm] = useState({ ingredientId: "", quantity: 0 });

  const filtered = dishes.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({ name: "", description: "", category: "", sellingPrice: 0 });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/dishes/${editingId}` : "/api/dishes";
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

    const saved: DishWithRecipe = await res.json();
    if (editingId) {
      setDishes((prev) => prev.map((d) => (d.id === editingId ? { ...d, ...saved } : d)));
    } else {
      setDishes((prev) => [...prev, saved].sort((a, b) => a.name.localeCompare(b.name)));
    }
    resetForm();
  };

  const handleEdit = (dish: DishWithRecipe) => {
    setForm({
      name: dish.name,
      description: dish.description ?? "",
      category: dish.category ?? "",
      sellingPrice: Number(dish.sellingPrice),
    });
    setEditingId(dish.id);
    setShowForm(true);
    setSelectedDish(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить блюдо?")) return;
    await fetch(`/api/dishes/${id}`, { method: "DELETE" });
    setDishes((prev) => prev.filter((d) => d.id !== id));
    if (selectedDish?.id === id) setSelectedDish(null);
  };

  const openDish = (dish: DishWithRecipe) => {
    setSelectedDish(dish);
    setShowForm(false);
  };

  const ensureRecipe = async (dish: DishWithRecipe) => {
    if (dish.recipe) return dish;
    const res = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dishId: dish.id, servings: 1 }),
    });
    const recipe: Recipe = await res.json();
    const updated: DishWithRecipe = { ...dish, recipe };
    setDishes((prev) => prev.map((d) => (d.id === dish.id ? updated : d)));
    setSelectedDish(updated);
    return updated;
  };

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDish) return;

    const dish = await ensureRecipe(selectedDish);
    if (!dish.recipe) return;

    const res = await fetch(`/api/recipes/${dish.recipe.id}/ingredients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(riForm),
    });

    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }

    const ri = await res.json();
    const updatedDish: DishWithRecipe = {
      ...dish,
      recipe: { ...dish.recipe, ingredients: [...dish.recipe.ingredients, ri] },
    };
    setDishes((prev) => prev.map((d) => (d.id === dish.id ? updatedDish : d)));
    setSelectedDish(updatedDish);
    setRiForm({ ingredientId: "", quantity: 0 });
  };

  const handleRemoveIngredient = async (dish: DishWithRecipe, riId: string) => {
    if (!dish.recipe) return;
    await fetch(`/api/recipes/${dish.recipe.id}/ingredients/${riId}`, { method: "DELETE" });
    const updatedDish: DishWithRecipe = {
      ...dish,
      recipe: {
        ...dish.recipe,
        ingredients: dish.recipe.ingredients.filter((ri) => ri.id !== riId),
      },
    };
    setDishes((prev) => prev.map((d) => (d.id === dish.id ? updatedDish : d)));
    setSelectedDish(updatedDish);
  };

  const updateServings = async (dish: DishWithRecipe, servings: number) => {
    if (!dish.recipe) return;
    const res = await fetch(`/api/recipes/${dish.recipe.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ servings }),
    });
    const updated = await res.json();
    const updatedDish: DishWithRecipe = { ...dish, recipe: updated };
    setDishes((prev) => prev.map((d) => (d.id === dish.id ? updatedDish : d)));
    setSelectedDish(updatedDish);
  };

  return (
    <div className="flex gap-6">
      {/* Left: list */}
      <div className="flex-1 space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Поиск блюда..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          <button
            onClick={() => { resetForm(); setSelectedDish(null); setShowForm(true); }}
            className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
          >
            + Добавить
          </button>
        </div>

        {showForm && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-semibold mb-4">{editingId ? "Редактировать блюдо" : "Новое блюдо"}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium block mb-1">Название *</label>
                  <input
                    required value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Категория</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Первое, Второе, Выпечка..."
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Описание</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
              {canEditPrice && (
                <div>
                  <label className="text-sm font-medium block mb-1">Цена продажи (₸)</label>
                  <input
                    type="number" min="0" step="0.01"
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                </div>
              )}
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={resetForm} className="px-4 py-2 border border-[var(--border)] rounded-lg text-sm hover:bg-[var(--muted)] transition">Отмена</button>
                <button type="submit" className="px-4 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">{editingId ? "Сохранить" : "Создать"}</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Название</th>
                <th className="text-left px-4 py-3 font-medium">Категория</th>
                {canEditPrice && <th className="text-right px-4 py-3 font-medium">Цена (₸)</th>}
                <th className="text-center px-4 py-3 font-medium">Рецепт</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-[var(--muted-foreground)]">
                    {search ? "Ничего не найдено" : "Блюд ещё нет"}
                  </td>
                </tr>
              ) : (
                filtered.map((dish) => (
                  <tr
                    key={dish.id}
                    className={`border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition cursor-pointer ${selectedDish?.id === dish.id ? "bg-blue-50" : ""}`}
                    onClick={() => openDish(dish)}
                  >
                    <td className="px-4 py-3 font-medium">{dish.name}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{dish.category ?? "—"}</td>
                    {canEditPrice && (
                      <td className="px-4 py-3 text-right">
                        {Number(dish.sellingPrice) > 0
                          ? `${Number(dish.sellingPrice).toLocaleString("ru-RU")} ₸`
                          : <span className="text-[var(--muted-foreground)]">—</span>}
                      </td>
                    )}
                    <td className="px-4 py-3 text-center">
                      {dish.recipe ? (
                        <span className="text-green-600 text-xs font-medium">✓ {dish.recipe.ingredients.length} инг.</span>
                      ) : (
                        <span className="text-[var(--muted-foreground)] text-xs">нет</span>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => handleEdit(dish)} className="text-xs px-3 py-1 border border-[var(--border)] rounded-md hover:bg-[var(--muted)] transition">Изм.</button>
                        <button onClick={() => handleDelete(dish.id)} className="text-xs px-3 py-1 border border-red-200 text-red-600 rounded-md hover:bg-red-50 transition">Удал.</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: recipe editor */}
      {selectedDish && (
        <div className="w-80 bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-4 h-fit sticky top-6">
          <div>
            <h3 className="font-semibold">{selectedDish.name}</h3>
            <p className="text-xs text-[var(--muted-foreground)]">Рецепт</p>
          </div>

          {selectedDish.recipe && (
            <div className="flex items-center gap-2">
              <label className="text-sm text-[var(--muted-foreground)]">Базовых порций:</label>
              <input
                type="number" min="1"
                value={selectedDish.recipe.servings}
                onChange={(e) => updateServings(selectedDish, Number(e.target.value))}
                className="w-16 px-2 py-1 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Ингредиенты</p>
            {selectedDish.recipe?.ingredients.length === 0 && (
              <p className="text-xs text-[var(--muted-foreground)]">Нет ингредиентов</p>
            )}
            {selectedDish.recipe?.ingredients.map((ri) => (
              <div key={ri.id} className="flex items-center justify-between text-sm bg-[var(--muted)] rounded-lg px-3 py-2">
                <span>{ri.ingredient.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--muted-foreground)]">{Number(ri.quantity)} {ri.ingredient.unit}</span>
                  <button
                    onClick={() => handleRemoveIngredient(selectedDish, ri.id)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >✕</button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddIngredient} className="space-y-2 border-t border-[var(--border)] pt-4">
            <p className="text-sm font-medium">Добавить ингредиент</p>
            <select
              required value={riForm.ingredientId}
              onChange={(e) => setRiForm({ ...riForm, ingredientId: e.target.value })}
              className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <option value="">Выбрать...</option>
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number" min="0.001" step="0.001" required
                placeholder="Кол-во"
                value={riForm.quantity || ""}
                onChange={(e) => setRiForm({ ...riForm, quantity: Number(e.target.value) })}
                className="flex-1 px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <button type="submit" className="px-3 py-2 bg-[var(--primary)] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">+</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
