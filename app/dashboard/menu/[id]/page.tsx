import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { hasMinRole } from "@/lib/permissions";
import { notFound } from "next/navigation";
import { MenuWeekClient } from "@/components/menu/menu-week-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MenuWeekPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getSession();

  const [menu, dishes] = await Promise.all([
    db.menu.findUnique({
      where: { id },
      include: {
        createdBy: { select: { name: true } },
        items: {
          include: { dish: true },
          orderBy: [{ dayOfWeek: "asc" }, { mealType: "asc" }],
        },
        purchaseList: {
          include: { items: { include: { ingredient: true } } },
        },
      },
    }),
    db.dish.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  if (!menu) notFound();

  const canGeneratePurchase = hasMinRole(session?.role, "OWNER");

  return (
    <div className="space-y-6">
      <MenuWeekClient
        menu={JSON.parse(JSON.stringify(menu))}
        allDishes={JSON.parse(JSON.stringify(dishes))}
        canGeneratePurchase={canGeneratePurchase}
      />
    </div>
  );
}
