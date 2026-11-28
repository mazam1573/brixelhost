import Link from "next/link";
import { formatMoney, termTotal, toNumber } from "@/lib/money";
import { Badge } from "@/components/ui/badge";

export type PricingPackage = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  introPrice: { toString(): string } | number;
  renewalPrice: { toString(): string } | number;
  isPopular: boolean;
  features: Array<{ key: string; label: string; value: string }>;
};

export function PricingCards({
  packages,
  productSlug,
  cycleMonths = 12,
  discountPercent = 15,
}: {
  packages: PricingPackage[];
  productSlug: string;
  cycleMonths?: number;
  discountPercent?: number;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {packages.map((pkg) => {
        const intro = toNumber(pkg.introPrice);
        const renewal = toNumber(pkg.renewalPrice);
        const total = termTotal(intro, cycleMonths, discountPercent);
        const monthly = total / cycleMonths;
        return (
          <article
            key={pkg.id}
            className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-sm ${
              pkg.isPopular ? "border-teal-400 ring-2 ring-teal-100" : "border-slate-200"
            }`}
          >
            {pkg.isPopular ? (
              <Badge tone="teal" className="absolute -top-2.5 right-5">
                Most chosen
              </Badge>
            ) : null}
            <h3 className="text-lg font-semibold">{pkg.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{pkg.tagline}</p>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {formatMoney(monthly)}
              <span className="text-sm font-medium text-slate-500">/mo</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              First {cycleMonths} months {formatMoney(total)} total. Renews at {formatMoney(renewal)}/mo.
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
              {pkg.features.slice(0, 7).map((feature) => (
                <li key={feature.key} className="flex justify-between gap-3">
                  <span className="text-slate-500">{feature.label}</span>
                  <span className="font-medium">{feature.value}</span>
                </li>
              ))}
            </ul>
            <Link
              href={`/order?plan=${pkg.id}&cycle=${cycleMonths}`}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Choose plan
            </Link>
          </article>
        );
      })}
    </div>
  );
}
