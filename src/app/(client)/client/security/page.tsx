import { auth } from "@/lib/auth";
import { listServices } from "@/modules/portal/service";

export default async function SecurityPage() {
  const session = await auth();
  const services = await listServices(session!.user.id);
  const vps = services.filter((s) => s.package.product.type === "VPS");
  return (
    <div>
      <h1 className="text-2xl font-semibold">Security</h1>
      <p className="mt-1 text-sm text-slate-500">
        SSL is issued with hosting. SSH keys for VPS attach here once the Virtualizor adapter is live.
      </p>
      <ul className="mt-6 space-y-3">
        {services.map((service) => (
          <li key={service.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-semibold">{service.package.name}</p>
            <p className="text-sm text-slate-500">Free DV SSL · status {service.status}</p>
          </li>
        ))}
        {vps.length === 0 ? (
          <li className="text-sm text-slate-500">No VPS yet — SSH key upload appears after a KVM plan is active.</li>
        ) : null}
      </ul>
    </div>
  );
}
