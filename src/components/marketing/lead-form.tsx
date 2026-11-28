"use client";

import { useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function LeadForm({ type }: { type: "CONTACT" | "MIGRATION" | "SALES" }) {
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  async function onSubmit(formData: FormData) {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        name: formData.get("name"),
        email: formData.get("email"),
        message: formData.get("message"),
      }),
    });
    setStatus(response.ok ? "ok" : "error");
  }

  if (status === "ok") {
    return <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">Thanks — we’ll reply shortly.</p>;
  }

  return (
    <form action={onSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" required />
      </div>
      {status === "error" ? <p className="text-sm text-red-600">Could not send. Try again.</p> : null}
      <Button type="submit">Send</Button>
    </form>
  );
}
