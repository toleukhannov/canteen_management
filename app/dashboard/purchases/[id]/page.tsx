import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PurchaseDetailPage({ params }: PageProps) {
  const { id } = await params;

  const list = await db.purchaseList.findUnique({
    where: { id },
    include: {
      menu: { select: { weekStart: true, weekEnd: true } },
      items: {
        include: { ingredient: true },
        orderBy: { ingredient: { name: "asc" } },
      },
    },
  });

  if (!list) notFound();

  const weekTitle = `${format(new Date(list.menu.weekStart), "d MMM", { locale: ru })} — ${format(new Date(list.menu.weekEnd), "d MMM yyyy", { locale: ru })}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/purchases" className="text-sm text-[var(--primary)] hover:underline">← Все закупки</Link>
          <h1 className="text-2xl font-bold mt-1">Закупка: {weekTitle}</h1>
        </div>
        <a
          href={`/api/purchases/${id}/export`}
          className="px-4 py-2 border border-green-300 text-green-700 font-medium text-sm rounded-lg hover:bg-green-50 transition"
        >
          ⬇ Скачать Excel
        </a>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
            <tr>
              <th className="text-left px-4 py-3 font-medium">№</th>
              <th className="text-left px-4 py-3 font-medium">Ингредиент</th>
              <th className="text-left px-4 py-3 font-medium">Ед. изм.</th>
              <th className="text-right px-4 py-3 font-medium">Кол-во</th>
              <th className="text-right px-4 py-3 font-medium">Цена за ед. (₸)</th>
              <th className="text-right px-4 py-3 font-medium">Сумма (₸)</th>
            </tr>
          </thead>
          <tbody>
            {list.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition">
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{idx + 1}</td>
                <td className="px-4 py-3 font-medium">{item.ingredient.name}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{item.ingredient.unit}</td>
                <td className="px-4 py-3 text-right">{Number(item.requiredQuantity).toFixed(3)}</td>
                <td className="px-4 py-3 text-right">{Number(item.pricePerUnit).toLocaleString("ru-RU", { minimumFractionDigits: 2 })}</td>
                <td className="px-4 py-3 text-right font-medium">{Number(item.totalCost).toLocaleString("ru-RU", { minimumFractionDigits: 2 })}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-[var(--muted)] border-t-2 border-[var(--border)]">
            <tr>
              <td colSpan={5} className="px-4 py-3 font-bold text-right">ИТОГО:</td>
              <td className="px-4 py-3 font-bold text-right text-lg">{Number(list.totalCost).toLocaleString("ru-RU", { minimumFractionDigits: 2 })} ₸</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
