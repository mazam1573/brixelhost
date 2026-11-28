import { getSetting } from "@/lib/settings";

export const metadata = { title: "Status" };

export default async function StatusPage() {
  const message = await getSetting("status.message", "All systems operational");
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="text-4xl font-semibold">System status</h1>
      <p className="mt-6 rounded-2xl bg-emerald-50 p-6 text-emerald-900">{message}</p>
      <p className="mt-4 text-sm text-slate-500">
        This is the public status page until we attach an external status product. Incidents will be listed here.
      </p>
    </div>
  );
}
