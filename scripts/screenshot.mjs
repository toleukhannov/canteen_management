import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const BASE = "http://localhost:3000";
const OUT = path.resolve("screenshots");
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// 1. Login page
await page.goto(`${BASE}/login`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/01-login.png`, fullPage: false });
console.log("✅ Login page");

// 2. Log in
await page.fill('input[type="email"]', "admin@canteen.local");
await page.fill('input[type="password"]', "admin123");
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/dashboard`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/02-dashboard.png`, fullPage: false });
console.log("✅ Dashboard");

// 3. Ingredients
await page.goto(`${BASE}/dashboard/ingredients`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/03-ingredients.png`, fullPage: false });
console.log("✅ Ingredients");

// 4. Dishes
await page.goto(`${BASE}/dashboard/dishes`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/04-dishes.png`, fullPage: false });
console.log("✅ Dishes");

// 5. Menu list
await page.goto(`${BASE}/dashboard/menu`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/05-menu-list.png`, fullPage: false });
console.log("✅ Menu list");

// 6. Menu week (click first menu)
const menuLink = page.locator('a[href^="/dashboard/menu/"]').first();
if (await menuLink.count() > 0) {
  await menuLink.click();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${OUT}/06-menu-week.png`, fullPage: true });
  console.log("✅ Menu week grid");
}

// 7. Purchases
await page.goto(`${BASE}/dashboard/purchases`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/07-purchases.png`, fullPage: false });
console.log("✅ Purchases");

// 8. Purchase detail
const purchaseLink = page.locator('a[href^="/dashboard/purchases/"]').first();
if (await purchaseLink.count() > 0) {
  await purchaseLink.click();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${OUT}/08-purchase-detail.png`, fullPage: false });
  console.log("✅ Purchase detail");
}

// 9. Analytics
await page.goto(`${BASE}/dashboard/analytics`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/09-analytics.png`, fullPage: false });
console.log("✅ Analytics");

// 10. Users
await page.goto(`${BASE}/dashboard/users`);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${OUT}/10-users.png`, fullPage: false });
console.log("✅ Users");

await browser.close();
console.log(`\nAll screenshots saved to: ${OUT}`);
