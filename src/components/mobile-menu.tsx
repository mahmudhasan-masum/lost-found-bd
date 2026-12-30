"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    Menu,
    X,
    UserRound,
    LogIn,
    LogOut,
    FileText,
    Users,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type MobileMenuProps = {
    locale: string;
    bn: boolean;
};

export default function MobileMenu({ locale, bn }: MobileMenuProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const links = [
        {
            label: bn ? "হোম" : "Home",
            href: `/${locale}`,
        },
        {
            label: bn ? "হারানো জিনিস" : "Lost Items",
            href: `/${locale}/lost`,
        },
        {
            label: bn ? "পাওয়া জিনিস" : "Found Items",
            href: `/${locale}/found`,
        },
        {
            label: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
            href: `/${locale}/missing-persons`,
        },
        {
            label: bn ? "নিখোঁজ ও পাওয়া ব্যক্তিদের তালিকা" : "Missing & Found Reports",
            href: `/${locale}/missing-persons/all`,
            icon: Users,
            highlight: true,
        },
        {
            label: bn ? "যেভাবে কাজ করে" : "How It Works",
            href: `/${locale}/how-it-works`,
        },
        {
            label: bn ? "যোগাযোগ" : "Contact",
            href: `/${locale}/contact`,
        },
    ];

    const handleLogout = async () => {
        if (loading) return;

        setLoading(true);

        try {
            const { error } = await authClient.signOut();

            if (error) {
                console.error("Logout failed:", error);
                return;
            }

            setOpen(false);
            router.push(`/${locale}`);
            router.refresh();
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Open Menu Button */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border lg:hidden"
            >
                <Menu size={19} />
            </button>

            {/* Mobile Menu */}
            {open && (
                <div className="fixed inset-0 z-[100] lg:hidden">

                    {/* Overlay */}
                    <button
                        type="button"
                        aria-label="Close menu overlay"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-black/50"
                    />

                    <div className="absolute right-0 top-0 flex h-full w-[280px] max-w-[85%] flex-col bg-background p-5 shadow-2xl">

                        {/* Header */}
                        <div className="mb-8 flex items-center justify-between">
                            <span className="text-lg font-bold text-foreground">
                                Lost & Found BD
                            </span>

                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close menu"
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-border"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex flex-col gap-2">

                            {links.map((link) => {
                                const Icon = "icon" in link ? link.icon : null;

                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${"highlight" in link && link.highlight
                                                ? "bg-emerald-50 font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                                                : "text-foreground hover:bg-accent"
                                            }`}
                                    >
                                        {Icon && <Icon size={17} />}
                                        {link.label}
                                    </Link>
                                );
                            })}

                            {/* My Reports - Logged In Only */}
                            {!isPending && session && (
                                <Link
                                    href={`/${locale}/my-reports`}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary/15"
                                >
                                    <FileText size={17} />

                                    {bn ? "আমার রিপোর্ট" : "My Reports"}
                                </Link>
                            )}

                        </nav>

                        {/* Account Section */}
                        <div className="mt-auto border-t border-border pt-5">

                            {isPending ? (
                                <div className="py-3 text-center text-xs text-muted-foreground">
                                    {bn ? "লোড হচ্ছে..." : "Loading..."}
                                </div>
                            ) : session ? (

                                <div className="space-y-2">

                                    {/* My Profile */}
                                    <Link
                                        href={`/${locale}/profile`}
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 rounded-xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary hover:bg-primary/15"
                                    >
                                        <UserRound size={19} />

                                        {bn ? "আমার প্রোফাইল" : "My Profile"}
                                    </Link>

                                    {/* Logout */}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        disabled={loading}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                                    >
                                        <LogOut size={19} />

                                        {loading
                                            ? bn
                                                ? "লগআউট হচ্ছে..."
                                                : "Logging out..."
                                            : bn
                                                ? "লগআউট"
                                                : "Logout"}
                                    </button>

                                </div>

                            ) : (

                                <div className="space-y-2">

                                    {/* Login */}
                                    <Link
                                        href={`/${locale}/login`}
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white"
                                    >
                                        <LogIn size={19} />

                                        {bn ? "লগইন করুন" : "Login"}
                                    </Link>

                                    {/* Register */}
                                    <Link
                                        href={`/${locale}/register`}
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-semibold"
                                    >
                                        <UserRound size={19} />

                                        {bn ? "নতুন অ্যাকাউন্ট" : "Register"}
                                    </Link>

                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}
        </>
    );
}