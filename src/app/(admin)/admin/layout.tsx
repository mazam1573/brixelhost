import Link from "next/link";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { redirect } from "next/navigation";

const links = [
  ["Dashboard", "/admin"],
  ["Packages", "/admin/packages"],
  ["Offers", "/admin/offers"],
  ["Locations", "/admin/locations"],
  ["Orders", "/admin/orders"],
  ["Customers", "/admin/customers"],
  ["Leads", "/admin/leads"],
  ["CMS", "/admin/cms"],
  ["Tickets", "/admin/tickets"],
  ["Settings", "/admin/settings"],
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-slate-200 bg-slate-950 p-5 text-slate-200 lg:border-b-0 lg:border-r lg:border-slate-800">
        <Link href="/" className="text-sm font-semibold text-white">
          BrixelHost Admin
        </Link>
        <nav className="mt-6 grid gap-1 text-sm">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-white/10">
              {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="mt-8">
          <button className="text-xs text-slate-400 hover:text-white">Sign out</button>
        </form>
      </aside>
      <div className="bg-slate-50 p-6 lg:p-10">{children}</div>
    </div>
  );
}
