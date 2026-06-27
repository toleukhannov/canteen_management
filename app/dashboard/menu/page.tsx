import { db } from "@/lib/db";
import { MenuListClient } from "@/components/menu/menu-list-client";

export default async function MenuPage() {
  const menus = await db.menu.findMany({
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { items: true } },
      purchaseList: { select: { id: true, totalCost: true } },
    },
    orderBy: { weekStart: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Меню</h1>
      <MenuListClient initialMenus={JSON.parse(JSON.stringify(menus))} />
    </div>
  );
}
