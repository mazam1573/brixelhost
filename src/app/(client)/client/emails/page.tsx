import { auth } from "@/lib/auth";
import { listServices } from "@/modules/portal/service";
import { addMailboxAction } from "../actions";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function EmailsPage() {
  const session = await auth();
  const services = await listServices(session!.user.id);
  const boxes = services.flatMap((s) => s.mailboxes);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Email</h1>
      <p className="mt-1 text-sm text-slate-500">Mailboxes and forwarders. Webmail link appears when the adapter is live.</p>
      <ul className="mt-6 space-y-3">
        {boxes.map((box) => (
          <li key={box.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            {box.address}
            {box.forwardTo ? ` → ${box.forwardTo}` : ""}
          </li>
        ))}
      </ul>
      {services.length ? (
        <form action={addMailboxAction} className="mt-8 max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <Select name="serviceId">
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.package.name}
              </option>
            ))}
          </Select>
          <Label>Address</Label>
          <Input name="address" placeholder="hello@yourdomain.com" required />
          <Label>Forward to (optional)</Label>
          <Input name="forwardTo" />
          <Button type="submit">Create mailbox</Button>
        </form>
      ) : null}
    </div>
  );
}
