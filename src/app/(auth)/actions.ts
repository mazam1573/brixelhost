"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { addToCart } from "@/modules/checkout/service";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = String(formData.get("callbackUrl") ?? "/client");
  try {
    await signIn("credentials", { email, password, redirectTo: callbackUrl });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw error;
  }
}

export async function registerAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const planId = String(formData.get("plan") ?? "");
  const cycle = Number(formData.get("cycle") ?? 12);
  if (!name || !email || password.length < 8) {
    redirect("/register?error=invalid");
  }
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) redirect("/register?error=exists");
  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 12), role: "CLIENT" },
  });
  if (planId) {
    await addToCart({ userId: user.id, packageId: planId, cycleMonths: cycle || 12 });
  }
  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: planId ? "/checkout" : "/client",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
