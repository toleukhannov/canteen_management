import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasMinRole } from "@/lib/permissions";
import { ROLE_LABELS } from "@/types";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const [dishCount, ingredientCount, menuCount] = await Promise.all([
    db.dish.count({ where: { isActive: true } }),
    db.ingredient.count(),
    db.menu.count(),
  ]);

  const recentMenus = await db.menu.findMany({
    take: 3,
    orderBy: { weekStart: "desc" },
    include: { _count: { select: { items: true } } },
  });

  const isOwner = hasMinRole(session.role, "OWNER");

  let totalExpenses = null;
  if (isOwner) {
    const lists = await db.purchaseList.aggregate({ _sum: { totalCost: true } });
    totalExpenses = lists._sum.totalCost;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          Добро пожаловать, {session.name}
        </h1>
        <p className="text-[var(--muted-foreground)] mt-1">
          Роль: {ROLE_LABELS[session.role]}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Блюд" value={dishCount} icon="🍲" href="/dashboard/dishes" />
        <StatCard label="Ингредиентов" value={ingredientCount} icon="🥬" href="/dashboard/ingredients" />
        <StatCard label="Меню создано" value={menuCount} icon="📅" href="/dashboard/menu" />
        {isOwner && totalExpenses !== null && (
          <StatCard
            label="Общие расходы"
            value={`${Number(totalExpenses).toLocaleString("ru-RU")} ₸`}
            icon="💰"
            href="/dashboard/analytics"
          />
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Последние меню</h2>
        {recentMenus.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center">
            <p className="text-[var(--muted-foreground)]">Меню ещё не созданы</p>
            <Link
              href="/dashboard/menu"
              className="mt-3 inline-block text-[var(--primary)] text-sm hover:underline"
            >
              Создать первое меню →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentMenus.map((menu) => {
              const ws = new Date(menu.weekStart).toLocaleDateString("ru-RU", {
                day: "numeric", month: "long",
              });
              const we = new Date(menu.weekEnd).toLocaleDateString("ru-RU", {
                day: "numeric", month: "long",
              });
              return (
                <Link
                  key={menu.id}
                  href={`/dashboard/menu/${menu.id}`}
                  className="flex items-center justify-between bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-4 hover:border-[var(--primary)] transition-colors"
                >
                  <div>
                    <p className="font-medium">{ws} — {we}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      {menu._count.items} позиций
                    </p>
                  </div>
                  <span className="text-[var(--muted-foreground)]">→</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  href,
}: {
  label: string;
  value: string | number;
  icon: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--primary)] transition-colors"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{label}</p>
    </Link>
  );
}
