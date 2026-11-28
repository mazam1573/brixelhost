import { SiteFooter, SiteHeader } from "@/components/marketing/chrome";

export const dynamic = "force-dynamic";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="bg-slate-950 px-4 py-2 text-center text-xs text-slate-300">
        All systems operational · 99.99% uptime SLA · Renewal price printed on every card
      </div>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
