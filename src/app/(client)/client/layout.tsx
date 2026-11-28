import Link from "next/link";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { redirect } from "next/navigation";

const links = [
  ["Overview", "/client"],
  ["Websites", "/client/websites"],
  ["Email", "/client/emails"],
  ["Domains", "/client/domains"],
  ["Security", "/client/security"],
  ["Billing", "/client/billing"],
  ["Support", "/client/tickets"],
  ["Account", "/client/account"],
];

export const dynamic = "force-dynamic";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/client");
  if (session.user.role === "ADMIN" || session.user.role === "STAFF") {
    // staff can still view client chrome when testing
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[220px_1fr]">
      <aside className="bg-slate-950 p-5 text-slate-200">
        <Link href="/" className="text-sm font-semibold text-white">
          BrixelHost
        </Link>
        <p className="mt-1 text-xs text-slate-400">{session.user.email}</p>
        <nav className="mt-6 grid gap-1 text-sm">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-white/10">
              {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="mt-8">
          <button className="text-xs text-slate-400">Sign out</button>
        </form>
      </aside>
      <div className="bg-slate-50 p-6 lg:p-10">{children}</div>
    </div>
  );
}
