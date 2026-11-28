"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function DomainSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <form
      className="mt-10 flex max-w-xl flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(`/domains?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <Input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Find the domain your brand deserves"
        className="border-0 shadow-none focus:ring-0"
      />
      <Button type="submit" className="shrink-0">
        Search
      </Button>
    </form>
  );
}
