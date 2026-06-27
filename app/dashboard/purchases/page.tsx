import { db } from "@/lib/db";
import { PurchasesClient } from "@/components/purchases/purchases-client";

export default async function PurchasesPage() {
  const lists = await db.purchaseList.findMany({
    include: {
      menu: { select: { weekStart: true, weekEnd: true } },
      _count: { select: { items: true } },
    },
    orderBy: { menu: { weekStart: "desc" } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Закупки</h1>
      <PurchasesClient initialLists={JSON.parse(JSON.stringify(lists))} />
    </div>
  );
}
