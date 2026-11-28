import { db } from "@/lib/db";
import { applyCoupon, roundMoney, termTotal, toNumber } from "@/lib/money";
import { findOffer, getPackageById } from "@/modules/catalog/service";
import { brandedHtml, sendMail } from "@/lib/email";
import { getProvider } from "@/modules/provisioning";

function orderNumber() {
  return `BH-${Date.now().toString(36).toUpperCase()}`;
}

export async function getCart(userId: string) {
  return db.cartItem.findMany({
    where: { userId },
    include: {
      package: { include: { product: true, cycles: { include: { cycle: true } } } },
      location: true,
    },
  });
}

export async function addToCart(input: {
  userId: string;
  packageId: string;
  cycleMonths: number;
  locationId?: string;
  domainHint?: string;
}) {
  return db.cartItem.create({
    data: {
      userId: input.userId,
      packageId: input.packageId,
      cycleMonths: input.cycleMonths,
      locationId: input.locationId,
      domainHint: input.domainHint,
    },
  });
}

export async function removeCartItem(userId: string, id: string) {
  return db.cartItem.deleteMany({ where: { id, userId } });
}

export async function quoteCart(userId: string, couponCode?: string) {
  const items = await getCart(userId);
  const lines = items.map((item) => {
    const cycle = item.package.cycles.find((c) => c.cycle.months === item.cycleMonths)?.cycle;
    const discountPercent = cycle?.discountPercent ?? 0;
    const unit = termTotal(item.package.introPrice, item.cycleMonths, discountPercent);
    return {
      item,
      unit,
      renewal: toNumber(item.package.renewalPrice),
    };
  });
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.unit, 0));
  const offer = couponCode ? await findOffer(couponCode) : null;
  const { discount, total } = applyCoupon(subtotal, offer);
  return { items, lines, subtotal, discount, total, offer };
}

export async function placeOrder(input: {
  userId: string;
  couponCode?: string;
  paymentMethod: "STRIPE" | "PAYPAL" | "BANK_TRANSFER";
  notes?: string;
}) {
  const quote = await quoteCart(input.userId, input.couponCode);
  if (!quote.items.length) throw new Error("CART_EMPTY");

  const user = await db.user.findUnique({ where: { id: input.userId } });
  const order = await db.order.create({
    data: {
      number: orderNumber(),
      userId: input.userId,
      status: input.paymentMethod === "BANK_TRANSFER" ? "PENDING_PAYMENT" : "PENDING_PAYMENT",
      subtotal: quote.subtotal,
      discount: quote.discount,
      total: quote.total,
      couponCode: quote.offer?.code,
      notes: input.notes,
      items: {
        create: quote.lines.map((line) => ({
          packageId: line.item.packageId,
          cycleMonths: line.item.cycleMonths,
          locationId: line.item.locationId,
          unitPrice: line.unit,
          renewalPrice: line.renewal,
          domainHint: line.item.domainHint,
        })),
      },
      payments: {
        create: {
          provider: input.paymentMethod,
          amount: quote.total,
          status: "PENDING",
        },
      },
    },
    include: { items: { include: { package: true } } },
  });

  await db.cartItem.deleteMany({ where: { userId: input.userId } });

  if (user) {
    await sendMail({
      to: user.email,
      subject: `Order ${order.number} received`,
      html: brandedHtml(
        "We received your order",
        `<p>Hi ${user.name},</p><p>Order <strong>${order.number}</strong> for ${quote.total.toFixed(2)} USD is in progress. We'll email you as soon as payment is confirmed and the service is ready.</p>`,
      ),
    });
  }

  return order;
}

export async function markOrderPaid(orderId: string, providerId?: string) {
  const order = await db.order.update({
    where: { id: orderId },
    data: {
      status: "PROVISIONING_MANUAL",
      payments: {
        updateMany: {
          where: { orderId },
          data: { status: "SUCCEEDED", providerId },
        },
      },
    },
    include: { items: true, user: true },
  });

  for (const item of order.items) {
    const renewsAt = new Date();
    renewsAt.setMonth(renewsAt.getMonth() + item.cycleMonths);
    const service = await db.service.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        packageId: item.packageId,
        locationId: item.locationId,
        status: "PENDING",
        provider: "MANUAL",
        renewsAt,
      },
    });
    await db.invoice.create({
      data: {
        number: `INV-${order.number}-${item.id.slice(-4).toUpperCase()}`,
        userId: order.userId,
        serviceId: service.id,
        amount: item.unitPrice,
        status: "PAID",
        dueAt: new Date(),
        paidAt: new Date(),
        periodStart: new Date(),
        periodEnd: renewsAt,
      },
    });
  }

  await sendMail({
    to: order.user.email,
    subject: `Payment received for ${order.number}`,
    html: brandedHtml(
      "Payment confirmed",
      `<p>Thanks ${order.user.name}. Payment for <strong>${order.number}</strong> is in. Our team is provisioning your service and will send credentials shortly.</p>`,
    ),
  });

  return order;
}

export async function fulfillOrder(orderId: string, credentials: string, panelUrl?: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { services: true, user: true, items: { include: { package: true } } },
  });
  if (!order) throw new Error("NOT_FOUND");

  const provider = getProvider("MANUAL");
  for (const service of order.services) {
    const result = await provider.createAccount({
      serviceId: service.id,
      username: order.user.email.split("@")[0],
    });
    await db.service.update({
      where: { id: service.id },
      data: {
        status: "ACTIVE",
        credentials,
        panelUrl: panelUrl ?? result.panelUrl,
        username: result.username,
        provisionedAt: new Date(),
      },
    });
  }

  await db.order.update({ where: { id: orderId }, data: { status: "ACTIVE" } });

  await sendMail({
    to: order.user.email,
    subject: `Your BrixelHost service is ready`,
    html: brandedHtml(
      "You're online",
      `<p>Hi ${order.user.name},</p><p>Your order <strong>${order.number}</strong> is active. Sign in to the client area to view websites, email, and billing.</p><p>Credentials:</p><pre style="background:#f1f5f9;padding:12px;border-radius:8px;">${credentials}</pre>`,
    ),
  });

  return order;
}

export { getPackageById };
