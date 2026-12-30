import Link from "next/link";
import { getLocale } from "next-intl/server";

import MobileMenu from "@/components/mobile-menu";
import LanguageSwitcher from "@/components/language-switcher";
import AuthNavActions from "@/components/layout/auth-nav-actions";

import {
    HeartHandshake,
    Home,
    Search,
    Bell,
    Users,
} from "lucide-react";

export default async function Navbar() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const t = {
        home: bn ? "হোম" : "Home",
        lost: bn ? "হারানো জিনিস" : "Lost Items",
        found: bn ? "পাওয়া জিনিস" : "Found Items",
        publicReports: bn ? "নিখোঁজ ও পাওয়া" : "Missing & Found",
        how: bn ? "যেভাবে কাজ করে" : "How It Works",
        contact: bn ? "যোগাযোগ" : "Contact",
        myReports: bn ? "আমার রিপোর্ট" : "My Reports",
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-white/95 backdrop-blur-xl dark:bg-background/95">
            <div className="mx-auto grid h-[66px] w-full max-w-[1600px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 sm:px-5 lg:gap-5 lg:px-6 xl:px-8">

                {/* LOGO */}
                <Link
                    href={`/${locale}`}
                    className="flex min-w-0 shrink-0 items-center gap-2"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                        <HeartHandshake size={22} />
                    </div>

                    <div className="hidden sm:block">
                        <h1 className="whitespace-nowrap text-base font-extrabold leading-tight text-[#123b2b] dark:text-foreground lg:text-lg">
                            Lost & Found BD
                        </h1>

                        <p className="whitespace-nowrap text-[10px] text-muted-foreground">
                            Find · Help · Reunite
                        </p>
                    </div>
                </Link>

                {/* DESKTOP NAVIGATION */}
                <nav className="hidden min-w-0 items-center justify-center gap-0 xl:flex">

                    <Link
                        href={`/${locale}`}
                        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-2.5 py-2.5 text-xs font-bold text-white"
                    >
                        <Home size={15} />
                        {t.home}
                    </Link>

                    <Link
                        href={`/${locale}/lost`}
                        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold hover:bg-accent"
                    >
                        {t.lost}
                    </Link>

                    <Link
                        href={`/${locale}/found`}
                        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold hover:bg-accent"
                    >
                        {t.found}
                    </Link>

                    {/* MISSING & FOUND PERSONS */}
                    <Link
                        href={`/${locale}/missing-persons/all`}
                        className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                    >
                        <Users size={15} />
                        {t.publicReports}
                    </Link>

                    <a
                        href="#how-it-works"
                        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold hover:bg-accent"
                    >
                        {t.how}
                    </a>

                    <Link
                        href={`/${locale}/contact`}
                        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold hover:bg-accent"
                    >
                        {t.contact}
                    </Link>

                    <Link
                        href={`/${locale}/my-reports`}
                        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-semibold hover:bg-accent"
                    >
                        {t.myReports}
                    </Link>

                </nav>

                {/* RIGHT SIDE */}
                <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">

                    <div className="shrink-0">
                        <LanguageSwitcher />
                    </div>

                    <Link
                        href={`/${locale}/search`}
                        aria-label="Search"
                        className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted xl:flex"
                    >
                        <Search size={18} />
                    </Link>

                    <Link
                        href={`/${locale}/notifications`}
                        aria-label="Notifications"
                        className="relative hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted xl:flex"
                    >
                        <Bell size={18} />
                        <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-red-500" />
                    </Link>

                    {/* AUTH BUTTONS */}
                    <AuthNavActions locale={locale} bn={bn} />

                    {/* MOBILE MENU */}
                    <MobileMenu locale={locale} bn={bn} />

                </div>
            </div>
        </header>
    );
}