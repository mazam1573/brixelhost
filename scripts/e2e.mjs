// End-to-end smoke test. Usage:
//   BASE_URL=https://brixelhost.com ADMIN_EMAIL=... ADMIN_PASSWORD=... CRON_SECRET=... node scripts/e2e.mjs
// Creates one throwaway client account (e2e+<time>@example.com) and one unpaid order.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const results = [];
const ok = (name, pass, info = "") => {
  results.push({ name, pass, info });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  (" + info + ")" : ""}`);
};

async function step(name, fn) {
  try {
    const info = await fn();
    ok(name, true, info ?? "");
  } catch (e) {
    ok(name, false, String(e?.message ?? e).split("\n")[0]);
  }
}

const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

async function visit(path, expectText) {
  const res = await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
  if (!res || res.status() >= 400) throw new Error(`HTTP ${res?.status()}`);
  if (expectText) await page.getByText(expectText, { exact: false }).first().waitFor({ timeout: 10000 });
  return `HTTP ${res.status()}`;
}

// Public pages
for (const p of ["/", "/pricing", "/about", "/contact", "/help", "/locations", "/migrate", "/blog", "/affiliates", "/status", "/login", "/register"]) {
  await step(`page ${p}`, () => visit(p));
}
// Product pages from the home page links
await step("product page from pricing", async () => {
  await page.goto(BASE + "/pricing");
  const link = page.locator('a[href^="/order?plan="]').first();
  if (!(await link.count())) throw new Error("no plan links on /pricing");
  return "plan links present";
});
await step("404 page", async () => {
  const res = await page.goto(BASE + "/definitely-not-a-page-xyz");
  if (res.status() !== 404) throw new Error(`HTTP ${res.status()}`);
});
for (const p of ["/robots.txt", "/sitemap.xml"]) {
  await step(p, async () => {
    const r = await ctx.request.get(BASE + p);
    if (!r.ok()) throw new Error(`HTTP ${r.status()}`);
  });
}

// APIs
await step("cron rejects without secret", async () => {
  const r = await ctx.request.get(BASE + "/api/cron/dunning");
  if (r.status() !== 401) throw new Error(`HTTP ${r.status()}`);
});
if (process.env.CRON_SECRET) {
  await step("cron runs with secret", async () => {
    const r = await ctx.request.get(BASE + "/api/cron/dunning?secret=" + encodeURIComponent(process.env.CRON_SECRET));
    if (!r.ok()) throw new Error(`HTTP ${r.status()}`);
    return (await r.text()).slice(0, 80);
  });
}
await step("lead API validates input", async () => {
  const r = await ctx.request.post(BASE + "/api/leads", { data: { type: "CONTACT" } });
  if (r.status() !== 400) throw new Error(`HTTP ${r.status()}`);
});
await step("stripe webhook rejects unsigned", async () => {
  const r = await ctx.request.post(BASE + "/api/webhooks/stripe", { data: "{}" });
  if (r.status() < 400) throw new Error(`HTTP ${r.status()}`);
  return `HTTP ${r.status()}`;
});

// Protected routes redirect to login
await step("/client needs login", async () => {
  await page.goto(BASE + "/client");
  if (!page.url().includes("/login")) throw new Error("not redirected: " + page.url());
});
await step("/admin needs login", async () => {
  await page.goto(BASE + "/admin");
  if (!page.url().includes("/login")) throw new Error("not redirected: " + page.url());
});

// Customer journey: choose plan -> register -> checkout -> order
const email = `e2e+${Date.now()}@example.com`;
const password = "E2eTestPass123!";
let orderNumber = "";
await step("choose plan sends guest to register", async () => {
  await page.goto(BASE + "/pricing");
  await page.locator('a[href^="/order?plan="]').first().click();
  await page.waitForURL((u) => u.pathname === "/register", { timeout: 15000 });
});
await step("register new client", async () => {
  await page.fill('input[name="name"]', "E2E Test");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([page.waitForURL((u) => /^\/(checkout|client)/.test(u.pathname), { timeout: 30000 }), page.locator('form button[type="submit"]').first().click()]);
  return page.url().replace(BASE, "");
});
await step("checkout shows the chosen plan", async () => {
  if (!page.url().includes("/checkout")) await page.goto(BASE + "/checkout");
  await page.getByText("Summary").waitFor({ timeout: 10000 });
  return (await page.locator("aside").innerText()).replace(/\s+/g, " ").slice(0, 100);
});
await step("place order (bank transfer)", async () => {
  await page.selectOption('select[name="method"]', "BANK_TRANSFER");
  await Promise.all([page.waitForURL(/\/client\/billing/, { timeout: 20000 }), page.getByRole("button", { name: "Place order" }).click()]);
  orderNumber = new URL(page.url()).searchParams.get("order") ?? "";
  if (!orderNumber) throw new Error("no order number in " + page.url());
  await page.getByText(orderNumber).first().waitFor({ timeout: 10000 });
  return orderNumber;
});
for (const p of ["/client", "/client/billing", "/client/domains", "/client/emails", "/client/websites", "/client/tickets", "/client/security", "/client/account"]) {
  await step(`client ${p}`, () => visit(p));
}
await step("cart page", () => visit("/cart"));
await step("client cannot open admin", async () => {
  await page.goto(BASE + "/admin");
  if (page.url().includes("/admin")) throw new Error("client reached admin");
});

// Admin journey
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const actx = await browser.newContext();
  const ap = await actx.newPage();
  ap.on("pageerror", (e) => errors.push(e.message));
  await step("wrong password is rejected", async () => {
    await ap.goto(BASE + "/login");
    await ap.fill('input[name="email"]', process.env.ADMIN_EMAIL);
    await ap.fill('input[name="password"]', "wrong-password-123");
    await ap.locator('form button[type="submit"]').click();
    await ap.getByText("Invalid email or password").waitFor({ timeout: 15000 });
  });
  await step("admin login", async () => {
    await ap.goto(BASE + "/login?callbackUrl=/admin");
    await ap.fill('input[name="email"]', process.env.ADMIN_EMAIL);
    await ap.fill('input[name="password"]', process.env.ADMIN_PASSWORD);
    await Promise.all([ap.waitForURL((u) => u.pathname.startsWith("/admin"), { timeout: 30000 }), ap.locator('form button[type="submit"]').click()]);
  });
  for (const p of ["/admin", "/admin/packages", "/admin/offers", "/admin/locations", "/admin/customers", "/admin/leads", "/admin/tickets", "/admin/cms", "/admin/settings"]) {
    await step(`admin ${p}`, async () => {
      const res = await ap.goto(BASE + p, { waitUntil: "domcontentloaded" });
      if (res.status() >= 400 || !ap.url().includes(p)) throw new Error(`HTTP ${res.status()} at ${ap.url()}`);
    });
  }
  await step("admin sees the new order", async () => {
    await ap.goto(BASE + "/admin/orders");
    if (orderNumber) await ap.getByText(orderNumber).first().waitFor({ timeout: 10000 });
  });
  await step("admin sees the new customer", async () => {
    await ap.goto(BASE + "/admin/customers");
    await ap.getByText(email).first().waitFor({ timeout: 10000 });
  });
  await actx.close();
}

await step("no uncaught browser errors", async () => {
  if (errors.length) throw new Error(errors.slice(0, 3).join(" | "));
});

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed. Test account: ${email}`);
process.exit(failed.length ? 1 : 0);
