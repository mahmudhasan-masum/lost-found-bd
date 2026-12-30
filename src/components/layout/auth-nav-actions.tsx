"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, UserRound, Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";

type Props = {
    locale: string;
    bn: boolean;
};

export default function AuthNavActions({ locale, bn }: Props) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        try {
            setLoading(true);

            const { error } = await authClient.signOut();

            if (error) {
                throw new Error("Logout failed");
            }

            router.push(`/${locale}`);
            router.refresh();
        } catch (error) {
            console.error("Logout error:", error);
            setLoading(false);
        }
    }

    if (isPending) {
        return (
            <div className="hidden h-10 w-28 animate-pulse rounded-full bg-muted sm:block" />
        );
    }

    if (!session) {
        return (
            <Link
                href={`/${locale}/login`}
                className="hidden shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-3 py-2.5 text-[11px] font-bold text-white hover:bg-primary/90 sm:flex"
            >
                <UserRound size={14} />
                {bn ? "লগইন / রেজিস্ট্রেশন" : "Login / Register"}
            </Link>
        );
    }

    return (
        <div className="hidden items-center gap-2 sm:flex">
            <Link
                href={`/${locale}/profile`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2.5 text-xs font-bold hover:bg-accent"
            >
                <UserRound size={15} />
                {bn ? "প্রোফাইল" : "Profile"}
            </Link>

            <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
                {loading ? (
                    <Loader2 size={15} className="animate-spin" />
                ) : (
                    <LogOut size={15} />
                )}

                {bn ? "লগআউট" : "Logout"}
            </button>
        </div>
    );
}