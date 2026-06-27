"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Role } from "@prisma/client";
import { hasMinRole } from "@/hooks/use-role";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  minRole?: Role;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Главная", icon: "📊" },
  { href: "/dashboard/menu", label: "Меню", icon: "📅" },
  { href: "/dashboard/dishes", label: "Блюда", icon: "🍲" },
  { href: "/dashboard/ingredients", label: "Ингредиенты", icon: "🥬" },
  { href: "/dashboard/purchases", label: "Закупки", icon: "🛒", minRole: "OWNER" },
  { href: "/dashboard/analytics", label: "Аналитика", icon: "📈", minRole: "OWNER" },
  { href: "/dashboard/users", label: "Пользователи", icon: "👥", minRole: "ADMIN" },
];

interface SidebarProps {
  role: Role;
  userName: string;
  onLogout: () => void;
}

export function Sidebar({ role, userName, onLogout }: SidebarProps) {
  const pathname = usePathname();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.minRole || hasMinRole(role, item.minRole)
  );

  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] bg-[var(--card)] border-r border-[var(--border)] flex flex-col z-10">
      <div className="px-4 py-5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍽️</span>
          <div>
            <p className="font-semibold text-sm leading-tight">Canteen</p>
            <p className="text-xs text-[var(--muted-foreground)]">Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--foreground)] hover:bg-[var(--muted)]"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-[var(--border)]">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-[var(--foreground)] truncate">{userName}</p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {role === "ADMIN" ? "Администратор" : role === "OWNER" ? "Владелец" : "Повар"}
          </p>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <span>🚪</span>
          Выйти
        </button>
      </div>
    </aside>
  );
}
