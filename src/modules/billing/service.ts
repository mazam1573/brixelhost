import { db } from "@/lib/db";
import { brandedHtml, sendMail } from "@/lib/email";
import { toNumber } from "@/lib/money";

export async function listInvoices(userId?: string) {
  return db.invoice.findMany({
    where: userId ? { userId } : undefined,
    include: { user: true, service: { include: { package: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInvoice(id: string) {
  return db.invoice.findUnique({
    where: { id },
    include: { user: true, service: { include: { package: true, location: true } } },
  });
}

export async function requestCancel(serviceId: string, userId: string) {
  const service = await db.service.findFirst({ where: { id: serviceId, userId } });
  if (!service) throw new Error("NOT_FOUND");
  return db.service.update({
    where: { id: serviceId },
    data: { status: "PENDING_CANCEL", cancelRequestedAt: new Date() },
  });
}

export async function approveCancel(serviceId: string) {
  return db.service.update({
    where: { id: serviceId },
    data: { status: "CANCELLED" },
  });
}

export async function upgradeService(serviceId: string, packageId: string) {
  const service = await db.service.findUnique({
    where: { id: serviceId },
    include: { package: true, user: true },
  });
  if (!service) throw new Error("NOT_FOUND");
  const next = await db.package.findUnique({ where: { id: packageId } });
  if (!next) throw new Error("PACKAGE_NOT_FOUND");

  const remainingMs = (service.renewsAt?.getTime() ?? Date.now()) - Date.now();
  const remainingMonths = Math.max(1, remainingMs / (1000 * 60 * 60 * 24 * 30));
  const delta = Math.max(0, toNumber(next.introPrice) - toNumber(service.package.introPrice));
  const prorata = Math.round(delta * remainingMonths * 100) / 100;

  await db.service.update({ where: { id: serviceId }, data: { packageId } });

  if (prorata > 0) {
    await db.invoice.create({
      data: {
        number: `INV-UP-${Date.now().toString(36).toUpperCase()}`,
        userId: service.userId,
        serviceId,
        amount: prorata,
        status: "OPEN",
        dueAt: new Date(),
        periodStart: new Date(),
        periodEnd: service.renewsAt,
      },
    });
  }

  return { service, prorata };
}

export async function runDunning() {
  const now = new Date();
  const in30 = addDays(now, 30);
  const in14 = addDays(now, 14);
  const in3 = addDays(now, 3);

  const dueSoon = await db.invoice.findMany({
    where: { status: { in: ["OPEN", "OVERDUE"] } },
    include: { user: true, service: { include: { package: true } } },
  });

  let sent = 0;
  for (const invoice of dueSoon) {
    if (invoice.dueAt < now && invoice.status === "OPEN") {
      await db.invoice.update({ where: { id: invoice.id }, data: { status: "OVERDUE" } });
    }

    const days = daysUntil(invoice.dueAt, now);
    const flag =
      days <= 3 && !invoice.reminder3
        ? "reminder3"
        : days <= 14 && !invoice.reminder14
          ? "reminder14"
          : days <= 30 && !invoice.reminder30
            ? "reminder30"
            : null;
    if (!flag) continue;

    await sendMail({
      to: invoice.user.email,
      subject: `Invoice ${invoice.number} is due ${formatDue(invoice.dueAt)}`,
      html: brandedHtml(
        "Upcoming renewal",
        `<p>Hi ${invoice.user.name},</p><p>Invoice <strong>${invoice.number}</strong> for ${toNumber(invoice.amount).toFixed(2)} ${invoice.currency} is due ${invoice.dueAt.toDateString()}.</p><p>Pay from your client area to keep ${invoice.service?.package.name ?? "your service"} online.</p>`,
      ),
    });
    await db.invoice.update({
      where: { id: invoice.id },
      data: { [flag]: true },
    });
    sent += 1;
  }

  const renewing = await db.service.findMany({
    where: { status: "ACTIVE", renewsAt: { lte: in30 } },
    include: { package: true, invoices: true, user: true },
  });

  let created = 0;
  for (const service of renewing) {
    const hasOpen = service.invoices.some(
      (inv) => inv.status === "OPEN" || inv.status === "OVERDUE",
    );
    if (hasOpen || !service.renewsAt) continue;
    const periodEnd = new Date(service.renewsAt);
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    await db.invoice.create({
      data: {
        number: `INV-REN-${Date.now().toString(36).toUpperCase()}${created}`,
        userId: service.userId,
        serviceId: service.id,
        amount: service.package.renewalPrice,
        status: "OPEN",
        dueAt: service.renewsAt,
        periodStart: service.renewsAt,
        periodEnd,
      },
    });
    created += 1;
  }

  return { sent, created, scanned: dueSoon.length };
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function daysUntil(due: Date, now: Date) {
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDue(date: Date) {
  return date.toLocaleDateString("en-US", { dateStyle: "medium" });
}
