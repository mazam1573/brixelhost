import { Prisma } from "@prisma/client";

export type Money = Prisma.Decimal | number | string | { toString(): string };

export function toNumber(value: Money) {
  if (typeof value === "number") return value;
  return Number(value.toString());
}

export function formatMoney(value: Money, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(toNumber(value));
}

export function monthlyFromTerm(termTotal: Money, months: number) {
  if (!months) return 0;
  return toNumber(termTotal) / months;
}

export function termTotal(monthly: Money, months: number, discountPercent = 0) {
  const raw = toNumber(monthly) * months;
  return roundMoney(raw * (1 - discountPercent / 100));
}

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function applyCoupon(
  subtotal: number,
  offer?: { discountPercent: number; discountAmount: Money } | null,
) {
  if (!offer) return { discount: 0, total: roundMoney(subtotal) };
  const percentOff = subtotal * (offer.discountPercent / 100);
  const amountOff = toNumber(offer.discountAmount);
  const discount = roundMoney(Math.min(subtotal, percentOff + amountOff));
  return { discount, total: roundMoney(subtotal - discount) };
}
