import { auth } from "@/lib/auth";

export default async function AccountPage() {
  const session = await auth();
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="text-2xl font-semibold">Account</h1>
      <dl className="mt-6 space-y-3 text-sm">
        <div>
          <dt className="text-slate-500">Name</dt>
          <dd className="font-medium">{session?.user?.name}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Email</dt>
          <dd className="font-medium">{session?.user?.email}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Role</dt>
          <dd className="font-medium">{session?.user?.role}</dd>
        </div>
      </dl>
    </div>
  );
}
