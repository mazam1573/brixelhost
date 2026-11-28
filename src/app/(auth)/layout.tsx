import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-full place-items-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-950 text-sm text-teal-400">Bx</span>
          BrixelHost
        </Link>
        {children}
      </div>
    </div>
  );
}
