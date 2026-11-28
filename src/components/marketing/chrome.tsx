import Link from "next/link";
import { auth } from "@/lib/auth";

const productLinks = [
  { href: "/web-hosting", label: "Web hosting" },
  { href: "/wordpress-hosting", label: "WordPress" },
  { href: "/vps-hosting", label: "VPS" },
  { href: "/cloud-hosting", label: "Cloud" },
  { href: "/reseller-hosting", label: "Reseller" },
  { href: "/domains", label: "Domains" },
  { href: "/email", label: "Email" },
  { href: "/ssl", label: "SSL" },
];

export async function SiteHeader() {
  const session = await auth();
  const home = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF" ? "/admin" : "/client";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-950 text-sm text-teal-400">Bx</span>
          BrixelHost
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 lg:flex">
          {productLinks.slice(0, 5).map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-slate-950">
              {link.label}
            </Link>
          ))}
          <Link href="/pricing" className="hover:text-slate-950">
            Pricing
          </Link>
          <Link href="/locations" className="hover:text-slate-950">
            Locations
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {session?.user ? (
            <Link
              href={home}
              className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
            >
              {session.user.role === "CLIENT" ? "Client area" : "Admin"}
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden px-3 py-2 text-sm font-medium text-slate-700 sm:block">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">BrixelHost</p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Hosting with both prices on the card, locations you pick, and a 99.99% SLA with credits.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Products</p>
          <ul className="mt-3 space-y-2 text-sm">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">About</Link></li>
            <li><Link href="/migrate" className="hover:text-white">Migrate</Link></li>
            <li><Link href="/affiliates" className="hover:text-white">Affiliates</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link href="/status" className="hover:text-white">Status</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Legal</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/legal/privacy" className="hover:text-white">Privacy</Link></li>
            <li><Link href="/legal/tos" className="hover:text-white">Terms</Link></li>
            <li><Link href="/legal/refund" className="hover:text-white">Refunds</Link></li>
            <li><Link href="/legal/sla" className="hover:text-white">SLA</Link></li>
            <li><Link href="/legal/fair-use" className="hover:text-white">Fair use</Link></li>
            <li><Link href="/help" className="hover:text-white">Help</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} BrixelHost. Prices in USD. Unlimited features follow fair use.
      </div>
    </footer>
  );
}
