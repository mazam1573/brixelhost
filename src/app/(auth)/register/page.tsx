import { registerAction } from "../actions";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = { title: "Create account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string; error?: string }>;
}) {
  const { plan, cycle, error } = await searchParams;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      {error === "exists" ? (
        <p className="mt-3 text-sm text-red-600">An account with that email already exists.</p>
      ) : null}
      {error === "invalid" ? (
        <p className="mt-3 text-sm text-red-600">Name, email, and an 8+ character password are required.</p>
      ) : null}
      <p className="mt-2 text-sm text-slate-500">
        {plan ? "We’ll add the selected plan to your cart after signup." : "You can add a plan any time."}
      </p>
      <form action={registerAction} className="mt-6 space-y-4">
        <input type="hidden" name="plan" value={plan ?? ""} />
        <input type="hidden" name="cycle" value={cycle ?? "12"} />
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" minLength={8} required />
        </div>
        <Button type="submit" className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-teal-800">
          Log in
        </Link>
      </p>
    </div>
  );
}
