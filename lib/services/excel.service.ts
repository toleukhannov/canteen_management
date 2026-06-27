import * as XLSX from "xlsx";
import { PurchaseList, PurchaseItem, Ingredient } from "@prisma/client";

type PurchaseListWithItems = PurchaseList & {
  items: (PurchaseItem & { ingredient: Ingredient })[];
  menu: { weekStart: Date; weekEnd: Date };
};

export function generatePurchaseExcel(list: PurchaseListWithItems): Buffer {
  const weekStart = new Date(list.menu.weekStart).toLocaleDateString("ru-RU");
  const weekEnd = new Date(list.menu.weekEnd).toLocaleDateString("ru-RU");

  const rows = list.items.map((item, idx) => ({
    "№": idx + 1,
    "Ингредиент": item.ingredient.name,
    "Ед. изм.": item.ingredient.unit,
    "Кол-во": Number(item.requiredQuantity),
    "Цена за ед. (₸)": Number(item.pricePerUnit),
    "Сумма (₸)": Number(item.totalCost),
  }));

  rows.push({
    "№": 0,
    "Ингредиент": "ИТОГО",
    "Ед. изм.": "",
    "Кол-во": 0,
    "Цена за ед. (₸)": 0,
    "Сумма (₸)": Number(list.totalCost),
  });

  const ws = XLSX.utils.json_to_sheet(rows);

  // Column widths
  ws["!cols"] = [
    { wch: 4 },
    { wch: 30 },
    { wch: 10 },
    { wch: 10 },
    { wch: 18 },
    { wch: 15 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `Закупки ${weekStart}-${weekEnd}`);

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}
