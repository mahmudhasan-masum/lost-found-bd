import Link from "next/link";
import { getLocale } from "next-intl/server";
import {
    Search,
    MapPin,
    CalendarDays,
    ArrowRight,
    PackageSearch,
    SlidersHorizontal,
    HeartHandshake,
    Home,
    UserRound,
    ChevronDown,
    Image as ImageIcon,
    Gift,
    Banknote,
} from "lucide-react";

import { prisma } from "@/lib/prisma";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

const categories = [
    { value: "Mobile Phone", bn: "মোবাইল ফোন", en: "Mobile Phone" },
    { value: "Wallet", bn: "মানিব্যাগ", en: "Wallet" },
    { value: "Documents", bn: "ডকুমেন্ট", en: "Documents" },
    { value: "Bag", bn: "ব্যাগ", en: "Bag" },
    { value: "Keys", bn: "চাবি", en: "Keys" },
    { value: "Electronics", bn: "ইলেকট্রনিক্স", en: "Electronics" },
    { value: "Jewelry", bn: "অলংকার", en: "Jewelry" },
    { value: "Clothing", bn: "পোশাক", en: "Clothing" },
    { value: "Pet", bn: "পোষা প্রাণী", en: "Pet" },
    { value: "Other", bn: "অন্যান্য", en: "Other" },
];

type PageProps = {
    searchParams: Promise<{
        q?: string;
        category?: string;
        district?: string;
    }>;
};

export default async function FoundItemsPage({
    searchParams,
}: PageProps) {
    const locale = await getLocale();
    const bn = locale === "bn";

    const params = await searchParams;

    const query = params.q?.trim() || "";
    const category = params.category || "";
    const district = params.district?.trim() || "";

    // Database থেকে Found Reports খুঁজে আনা
    const reports = await prisma.report.findMany({
        where: {
            type: "FOUND",
            status: "ACTIVE",

            ...(category
                ? {
                    category: {
                        equals: category,
                        mode: "insensitive",
                    },
                }
                : {}),

            ...(district
                ? {
                    district: {
                        contains: district,
                        mode: "insensitive",
                    },
                }
                : {}),

            ...(query
                ? {
                    OR: [
                        {
                            title: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            category: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            description: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            district: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            upazila: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            union: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                        {
                            village: {
                                contains: query,
                                mode: "insensitive",
                            },
                        },
                    ],
                }
                : {}),
        },

        orderBy: {
            createdAt: "desc",
        },
    });

    const t = {
        home: bn ? "হোম" : "Home",
        lost: bn ? "হারানো জিনিস" : "Lost Items",
        found: bn ? "পাওয়া জিনিস" : "Found Items",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        how: bn ? "যেভাবে কাজ করে" : "How It Works",
        contact: bn ? "যোগাযোগ" : "Contact",
        login: bn ? "লগইন / রেজিস্ট্রেশন" : "Login / Register",

        badge: bn ? "পাওয়া জিনিসের তালিকা" : "Found Items Directory",
        title: bn ? "পাওয়া জিনিস খুঁজে নিন" : "Explore Found Items",

        description: bn
            ? "বাংলাদেশের বিভিন্ন স্থানে পাওয়া জিনিসের রিপোর্ট দেখুন। আপনার হারানো জিনিসটি এখানে খুঁজে পেতে পারেন।"
            : "Explore items found across different locations in Bangladesh. Your lost item might be here.",

        search: bn ? "খুঁজুন" : "Search",

        searchPlaceholder: bn
            ? "জিনিসের নাম লিখুন..."
            : "Search by item name...",

        allCategories: bn ? "সব ক্যাটাগরি" : "All Categories",

        allDistricts: bn ? "জেলার নাম লিখুন" : "Enter district name",

        results: bn ? "টি রিপোর্ট পাওয়া গেছে" : "reports found",

        latest: bn ? "সাম্প্রতিক রিপোর্ট" : "Latest Reports",

        details: bn ? "বিস্তারিত দেখুন" : "View Details",

        noResults: bn
            ? "কোনো রিপোর্ট পাওয়া যায়নি"
            : "No reports found",

        noResultsDesc: bn
            ? "অন্য নাম অথবা ক্যাটাগরি দিয়ে আবার খুঁজে দেখুন।"
            : "Try searching with another name or category.",

        create: bn ? "পাওয়ার রিপোর্ট করুন" : "Report Found Item",

        help: bn ? "আপনি কি কোনো জিনিস পেয়েছেন?" : "Found Something?",

        helpDesc: bn
            ? "আপনার পাওয়া জিনিসটির রিপোর্ট তৈরি করুন। প্রকৃত মালিককে খুঁজে পেতে সাহায্য করুন।"
            : "Create a report about an item you found and help reunite it with its owner.",

        privacy: "Privacy Policy",

        terms: "Terms & Conditions",

        copyright: bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved.",

        foundBadge: bn ? "পাওয়া গেছে" : "FOUND ITEM",

        unknownLocation: bn ? "লোকেশন উল্লেখ নেই" : "Location not specified",

        noImage: bn ? "ছবি নেই" : "No Image",

        cashReward: bn ? "নগদ পুরস্কার" : "Cash Reward",

        giftReward: bn ? "উপহার পুরস্কার" : "Gift Reward",

        otherReward: bn ? "বিশেষ পুরস্কার" : "Other Reward",
    };

    return (
        <main className="min-h-screen overflow-x-hidden bg-background text-foreground">

            {/* NAVBAR */}

            <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-white/95 backdrop-blur-xl dark:bg-background/95">
                <div className="mx-auto flex h-[66px] w-full max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-6 xl:px-8">

                    <Link
                        href={`/${locale}`}
                        className="flex shrink-0 items-center gap-2"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                            <HeartHandshake size={22} />
                        </div>

                        <div className="hidden sm:block">
                            <h1 className="whitespace-nowrap text-base font-extrabold text-[#123b2b] dark:text-foreground">
                                Lost & Found BD
                            </h1>

                            <p className="text-[10px] text-muted-foreground">
                                Find · Help · Reunite
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex">

                        <Link
                            href={`/${locale}`}
                            className="flex shrink-0 items-center gap-1 rounded-full px-3 py-2.5 text-xs font-semibold hover:bg-accent"
                        >
                            <Home size={15} />
                            {t.home}
                        </Link>

                        <Link
                            href={`/${locale}/lost`}
                            className="shrink-0 rounded-full px-3 py-2.5 text-xs font-semibold hover:bg-accent"
                        >
                            {t.lost}
                        </Link>

                        <Link
                            href={`/${locale}/found`}
                            className="shrink-0 rounded-full bg-primary px-3 py-2.5 text-xs font-bold text-white"
                        >
                            {t.found}
                        </Link>

                        <Link
                            href={`/${locale}/missing-persons`}
                            className="shrink-0 rounded-xl px-3 py-2.5 text-xs font-semibold hover:bg-accent"
                        >
                            {t.missing}
                        </Link>

                        <Link
                            href={`/${locale}/how-it-works`}
                            className="shrink-0 rounded-xl px-3 py-2.5 text-xs font-semibold hover:bg-accent"
                        >
                            {t.how}
                        </Link>

                        <Link
                            href={`/${locale}/contact`}
                            className="shrink-0 rounded-xl px-3 py-2.5 text-xs font-semibold hover:bg-accent"
                        >
                            {t.contact}
                        </Link>

                    </nav>

                    <div className="flex shrink-0 items-center gap-2">

                        <LanguageSwitcher />

                        <Link
                            href={`/${locale}/login`}
                            className="hidden items-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-[11px] font-bold text-white sm:flex"
                        >
                            <UserRound size={14} />
                            {t.login}
                        </Link>

                        <MobileMenu locale={locale} bn={bn} />

                    </div>

                </div>
            </header>

            {/* HERO */}

            <section className="relative overflow-hidden bg-[#eaf8f0] py-14 dark:bg-[#102b20] sm:py-20">

                <div className="container-main relative z-10">

                    <div className="max-w-2xl">

                        <span className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/80 px-4 py-2 text-xs font-bold text-primary dark:bg-black/20">
                            <PackageSearch size={16} />
                            {t.badge}
                        </span>

                        <h2 className="mt-5 text-3xl font-black leading-tight text-[#103d2b] dark:text-white sm:text-5xl">
                            {t.title}
                        </h2>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-[#40584a] dark:text-white/70 sm:text-base">
                            {t.description}
                        </p>

                        <Link
                            href={`/${locale}/found/create`}
                            className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90"
                        >
                            <Search size={17} />
                            {t.create}
                            <ArrowRight size={16} />
                        </Link>

                    </div>

                </div>

                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

            </section>

            {/* SEARCH AND FILTER */}

            <section className="container-main relative z-10 -mt-5">

                <form
                    action={`/${locale}/found`}
                    className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg md:grid-cols-[1.5fr_1fr_1fr_auto]"
                >

                    <div className="flex h-12 items-center gap-3 rounded-xl border border-border px-3">
                        <Search size={20} className="shrink-0 text-primary" />

                        <input
                            name="q"
                            defaultValue={params.q || ""}
                            placeholder={t.searchPlaceholder}
                            className="w-full min-w-0 bg-transparent text-sm outline-none"
                        />
                    </div>

                    <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-3">

                        <SlidersHorizontal
                            size={17}
                            className="shrink-0 text-primary"
                        />

                        <select
                            name="category"
                            defaultValue={category}
                            className="w-full min-w-0 bg-transparent text-sm outline-none"
                        >
                            <option value="">
                                {t.allCategories}
                            </option>

                            {categories.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {bn ? item.bn : item.en}
                                </option>
                            ))}

                        </select>

                        <ChevronDown size={14} />

                    </div>

                    <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-3">

                        <MapPin
                            size={18}
                            className="shrink-0 text-primary"
                        />

                        <input
                            name="district"
                            defaultValue={district}
                            placeholder={t.allDistricts}
                            className="w-full min-w-0 bg-transparent text-sm outline-none"
                        />

                    </div>

                    <button
                        type="submit"
                        className="h-12 rounded-xl bg-primary px-7 text-sm font-bold text-white hover:bg-primary/90"
                    >
                        {t.search}
                    </button>

                </form>

            </section>

            {/* REPORTS */}

            <section className="container-main py-12">

                <div className="mb-7 flex flex-wrap items-end justify-between gap-3">

                    <div>

                        <p className="text-xs font-bold text-primary">
                            {t.latest}
                        </p>

                        <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                            {t.found}
                        </h2>

                        <p className="mt-2 text-xs text-muted-foreground">
                            {reports.length} {t.results}
                        </p>

                    </div>

                    <Link
                        href={`/${locale}/found/create`}
                        className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-4 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                    >
                        {t.create}
                        <ArrowRight size={15} />
                    </Link>

                </div>

                {reports.length > 0 ? (

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        {reports.map((report) => {

                            const location = [
                                report.village,
                                report.union,
                                report.upazila,
                                report.district,
                            ]
                                .filter(Boolean)
                                .join(", ");

                            const date = new Date(
                                report.incidentDate
                            ).toLocaleDateString(
                                bn ? "bn-BD" : "en-US",
                                {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                }
                            );

                            const image = report.images[0];

                            const rewardAmount = report.rewardAmount
                                ? new Intl.NumberFormat(
                                    bn ? "bn-BD" : "en-US"
                                ).format(report.rewardAmount)
                                : null;

                            const rewardLabel =
                                report.rewardType === "CASH"
                                    ? t.cashReward
                                    : report.rewardType === "GIFT"
                                        ? t.giftReward
                                        : report.rewardType === "OTHER"
                                            ? t.otherReward
                                            : "";

                            return (

                                <article
                                    key={report.id}
                                    className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                                >

                                    <div className="relative flex h-52 items-center justify-center overflow-hidden bg-muted">

                                        {image ? (

                                            <img
                                                src={image}
                                                alt={report.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />

                                        ) : (

                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <ImageIcon size={40} />
                                                <span className="text-xs">
                                                    {t.noImage}
                                                </span>
                                            </div>

                                        )}

                                        <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-3 py-1.5 text-[10px] font-bold text-white">
                                            {t.foundBadge}
                                        </span>

                                        {/* REWARD BADGE */}

                                        {report.hasReward && (

                                            <span className="absolute right-3 top-3 inline-flex max-w-[65%] items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-[10px] font-extrabold text-amber-950 shadow-md">

                                                {report.rewardType === "CASH" ? (
                                                    <Banknote size={14} />
                                                ) : (
                                                    <Gift size={14} />
                                                )}

                                                <span className="truncate">
                                                    {report.rewardType === "CASH" && rewardAmount
                                                        ? `৳${rewardAmount} ${t.cashReward}`
                                                        : rewardLabel}
                                                </span>

                                            </span>

                                        )}

                                    </div>

                                    <div className="p-4">

                                        <h3 className="text-lg font-extrabold">
                                            {report.title}
                                        </h3>

                                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                                            {report.description}
                                        </p>

                                        <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">

                                            <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <MapPin
                                                    size={15}
                                                    className="shrink-0 text-primary"
                                                />

                                                {location || t.unknownLocation}
                                            </p>

                                            <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-primary"
                                                />

                                                {date}
                                            </p>

                                        </div>

                                        <Link
                                            href={`/${locale}/reports/${report.id}`}
                                            className="mt-5 flex items-center justify-between rounded-xl bg-primary/5 px-4 py-3 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                                        >
                                            {t.details}
                                            <ArrowRight size={16} />
                                        </Link>

                                    </div>

                                </article>

                            );
                        })}

                    </div>

                ) : (

                    <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-16 text-center">

                        <PackageSearch
                            size={45}
                            className="mx-auto text-muted-foreground"
                        />

                        <h3 className="mt-4 text-lg font-bold">
                            {t.noResults}
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {t.noResultsDesc}
                        </p>

                        <Link
                            href={`/${locale}/found`}
                            className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white"
                        >
                            {bn ? "সব রিপোর্ট দেখুন" : "View All Reports"}
                        </Link>

                    </div>

                )}

            </section>

            {/* HELP BANNER */}

            <section className="container-main pb-14">

                <div className="flex flex-col items-center justify-between gap-5 rounded-2xl bg-[#e8f8ef] p-6 dark:bg-[#18392a] sm:flex-row sm:p-9">

                    <div>

                        <h2 className="text-xl font-extrabold text-[#173c2b] dark:text-white">
                            {t.help}
                        </h2>

                        <p className="mt-2 text-sm text-[#40584a] dark:text-white/70">
                            {t.helpDesc}
                        </p>

                    </div>

                    <Link
                        href={`/${locale}/found/create`}
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white"
                    >
                        {t.create}
                        <ArrowRight size={16} />
                    </Link>

                </div>

            </section>

            {/* FOOTER */}

            <footer className="bg-[#064b2e] text-white">

                <div className="container-main grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">

                    <div>

                        <Link
                            href={`/${locale}`}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary">
                                <HeartHandshake size={24} />
                            </div>

                            <span className="text-lg font-extrabold">
                                Lost & Found BD
                            </span>
                        </Link>

                        <p className="mt-4 max-w-sm text-xs leading-6 text-white/70">
                            {t.description}
                        </p>

                    </div>

                    <div>

                        <h3 className="text-sm font-extrabold">
                            {bn ? "দ্রুত লিংক" : "Quick Links"}
                        </h3>

                        <div className="mt-4 flex flex-col gap-3 text-xs text-white/75">
                            <Link href={`/${locale}`}>{t.home}</Link>
                            <Link href={`/${locale}/lost`}>{t.lost}</Link>
                            <Link href={`/${locale}/found`}>{t.found}</Link>
                            <Link href={`/${locale}/missing-persons`}>{t.missing}</Link>
                        </div>

                    </div>

                    <div>

                        <h3 className="text-sm font-extrabold">
                            {bn ? "সহায়তা" : "Support"}
                        </h3>

                        <div className="mt-4 flex flex-col gap-3 text-xs text-white/75">
                            <Link href={`/${locale}/how-it-works`}>{t.how}</Link>
                            <Link href={`/${locale}/contact`}>{t.contact}</Link>
                            <Link href={`/${locale}/privacy`}>{t.privacy}</Link>
                            <Link href={`/${locale}/terms`}>{t.terms}</Link>
                        </div>

                    </div>

                    <div>

                        <h3 className="text-sm font-extrabold">
                            {bn ? "থিম পরিবর্তন" : "Change Theme"}
                        </h3>

                        <p className="mt-3 text-xs text-white/70">
                            {bn
                                ? "আপনার পছন্দের থিম নির্বাচন করুন।"
                                : "Choose your preferred theme."}
                        </p>

                        <div className="mt-4">
                            <ThemeToggle />
                        </div>

                    </div>

                </div>

                <div className="border-t border-white/15">

                    <div className="container-main py-5 text-center text-xs text-white/70">
                        © 2026 Lost & Found BD. {t.copyright}
                    </div>

                </div>

            </footer>

        </main>
    );
}