import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import { ShieldCheck, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { auth } from "@/lib/auth";
import ChangePasswordForm from "./change-password-form";

export default async function SecurityPage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect(`/${locale}/login`);
    }

    return (
        <main className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
                    <Link
                        href={`/${locale}/profile`}
                        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
                    >
                        <ArrowLeft size={17} />
                        {bn ? "প্রোফাইলে ফিরুন" : "Back to Profile"}
                    </Link>

                    <div className="flex items-center gap-2">
                        <ShieldCheck className="text-primary" size={21} />
                        <span className="font-extrabold">
                            {bn ? "অ্যাকাউন্ট নিরাপত্তা" : "Account Security"}
                        </span>
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-xl px-4 py-12">
                <div className="mb-8">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <ShieldCheck size={30} />
                    </div>

                    <h1 className="text-3xl font-black">
                        {bn ? "পাসওয়ার্ড পরিবর্তন" : "Change Password"}
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {bn
                            ? "আপনার অ্যাকাউন্ট নিরাপদ রাখতে নিয়মিত পাসওয়ার্ড পরিবর্তন করুন।"
                            : "Change your password to help keep your account secure."}
                    </p>
                </div>

                <div className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
                    <ChangePasswordForm bn={bn} />
                </div>
            </section>

            <footer className="bg-[#064b2e] py-6 text-center text-xs text-white/70">
                © 2026 Lost & Found BD.{" "}
                {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
            </footer>
        </main>
    );
}