import Link from "next/link";
import { getLocale } from "next-intl/server";

import {
    Search,
    MapPin,
    CalendarDays,
    ArrowLeft,
    ArrowRight,
    PackageSearch,
    Image as ImageIcon,
    ChevronDown,
} from "lucide-react";

import { prisma } from "@/lib/prisma";

type PageProps = {
    searchParams: Promise<{
        q?: string;
        district?: string;
        date?: string;
        type?: string;
        page?: string;
    }>;
};

const PAGE_SIZE = 12;

function getBangladeshDate() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

function getDateRange(date: string) {
    const today = getBangladeshDate();
    const current = new Date(`${today}T00:00:00+06:00`);

    if (date === "today") {
        return {
            gte: current,
            lt: new Date(current.getTime() + 24 * 60 * 60 * 1000),
        };
    }

    if (date === "week") {
        // Bangladesh date অনুযায়ী সপ্তাহের প্রথম দিন সোমবার
        const utcDate = new Date(`${today}T00:00:00Z`);
        const day = utcDate.getUTCDay();
        const daysFromMonday = day === 0 ? 6 : day - 1;

        const start = new Date(
            current.getTime() - daysFromMonday * 24 * 60 * 60 * 1000
        );

        return {
            gte: start,
            lt: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
        };
    }

    if (date === "month") {
        const year = Number(today.slice(0, 4));
        const month = Number(today.slice(5, 7));

        return {
            gte: new Date(
                `${year}-${String(month).padStart(2, "0")}-01T00:00:00+06:00`
            ),
            lt: new Date(
                month === 12
                    ? `${year + 1}-01-01T00:00:00+06:00`
                    : `${year}-${String(month + 1).padStart(2, "0")}-01T00:00:00+06:00`
            ),
        };
    }

    return undefined;
}

export default async function SearchPage({
    searchParams,
}: PageProps) {
    const locale = await getLocale();
    const bn = locale === "bn";

    const params = await searchParams;

    const query = params.q?.trim() || "";
    const district = params.district?.trim() || "";
    const date = params.date || "";

    const selectedType: "ALL" | "LOST" | "FOUND" =
        params.type === "LOST" || params.type === "FOUND"
            ? params.type
            : "ALL";
    const requestedPage = Math.max(
        1,
        Number.parseInt(params.page || "1", 10) || 1
    );

    const dateRange = getDateRange(date);

    // Search Filter
    const where = {
        type:
            selectedType === "ALL"
                ? {
                    in: ["LOST", "FOUND"] as ("LOST" | "FOUND")[],
                }
                : selectedType,

        status: "ACTIVE" as const,

        ...(district
            ? {
                district: {
                    contains: district,
                    mode: "insensitive" as const,
                },
            }
            : {}),

        ...(dateRange
            ? {
                incidentDate: dateRange,
            }
            : {}),

        ...(query
            ? {
                OR: [
                    {
                        title: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        category: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        description: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        district: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        upazila: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        union: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                    {
                        village: {
                            contains: query,
                            mode: "insensitive" as const,
                        },
                    },
                ],
            }
            : {}),
    };

    // Total Reports Count
    const totalReports = await prisma.report.count({
        where,
    });

    const totalPages = Math.ceil(totalReports / PAGE_SIZE);

    // Requested page যেন মোট পেজের বাইরে না যায়
    const currentPage =
        totalPages > 0
            ? Math.min(requestedPage, totalPages)
            : 1;

    // Pagination
    const reports = await prisma.report.findMany({
        where,

        orderBy: {
            createdAt: "desc",
        },

        skip: (currentPage - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
    });

    // Pagination URL তৈরি
    function getPageUrl(page: number) {
        const search = new URLSearchParams();

        if (query) search.set("q", query);
        if (district) search.set("district", district);
        if (date) search.set("date", date);

        if (selectedType !== "ALL") {
            search.set("type", selectedType);
        }

        search.set("page", String(page));

        return `/${locale}/search?${search.toString()}`;
    }

    const t = {
        home: bn ? "হোম" : "Home",

        title: bn ? "সার্চ রেজাল্ট" : "Search Results",

        allResults: bn ? "সকল রিপোর্ট" : "All Reports",

        lostResults: bn
            ? "হারানো জিনিসের রিপোর্ট"
            : "Lost Item Reports",

        foundResults: bn
            ? "পাওয়া জিনিসের রিপোর্ট"
            : "Found Item Reports",

        description: bn
            ? "হারানো ও পাওয়া জিনিসের রিপোর্ট খুঁজে দেখুন।"
            : "Search through lost and found item reports.",

        placeholder: bn
            ? "জিনিসের নাম লিখুন..."
            : "Search items...",

        district: bn ? "জেলার নাম" : "District name",

        all: bn ? "সব রিপোর্ট" : "All Reports",
        lost: bn ? "হারানো (Lost)" : "Lost",
        found: bn ? "পাওয়া (Found)" : "Found",

        allDates: bn ? "সব সময়" : "All Dates",
        today: bn ? "আজ" : "Today",
        week: bn ? "এই সপ্তাহ" : "This Week",
        month: bn ? "এই মাস" : "This Month",

        search: bn ? "খুঁজুন" : "Search",

        results: bn
            ? "টি রিপোর্ট পাওয়া গেছে"
            : "reports found",

        lostBadge: bn ? "হারানো হয়েছে" : "LOST ITEM",
        foundBadge: bn ? "পাওয়া গেছে" : "FOUND ITEM",

        noResults: bn
            ? "কোনো রিপোর্ট পাওয়া যায়নি"
            : "No reports found",

        noResultsDesc: bn
            ? "অন্য নাম অথবা জেলা দিয়ে আবার খুঁজে দেখুন।"
            : "Try searching with another keyword or district.",

        noImage: bn ? "ছবি নেই" : "No Image",

        unknownLocation: bn
            ? "লোকেশন উল্লেখ নেই"
            : "Location not specified",

        details: bn ? "বিস্তারিত দেখুন" : "View Details",

        back: bn ? "হোমে ফিরে যান" : "Back to Home",

        previous: bn ? "আগের পেজ" : "Previous",

        next: bn ? "পরের পেজ" : "Next",

        page: bn ? "পেজ" : "Page",

        of: bn ? "এর মধ্যে" : "of",
    };

    const resultHeading =
        selectedType === "LOST"
            ? t.lostResults
            : selectedType === "FOUND"
                ? t.foundResults
                : t.allResults;

    return (
        <main className="min-h-screen bg-background text-foreground">

            {/* HEADER */}

            <header className="border-b border-border bg-card">
                <div className="container-main flex h-16 items-center justify-between">

                    <Link
                        href={`/${locale}`}
                        className="text-lg font-extrabold text-primary"
                    >
                        Lost & Found BD
                    </Link>

                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
                    >
                        <ArrowLeft size={16} />
                        {t.home}
                    </Link>

                </div>
            </header>

            {/* HERO */}

            <section className="bg-[#eaf8f0] py-12 dark:bg-[#102b20] sm:py-16">
                <div className="container-main">

                    <div className="mx-auto max-w-2xl text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
                            <Search size={27} />
                        </div>

                        <h1 className="mt-5 text-3xl font-black text-[#103d2b] dark:text-white sm:text-4xl">
                            {t.title}
                        </h1>

                        <p className="mt-3 text-sm leading-7 text-[#40584a] dark:text-white/70">
                            {t.description}
                        </p>

                    </div>

                </div>
            </section>

            {/* SEARCH FORM */}

            <section className="container-main relative -mt-5">

                <form
                    action={`/${locale}/search`}
                    method="GET"
                    className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg md:grid-cols-[1fr_1.4fr_1fr_1fr_auto]"
                >

                    {/* REPORT TYPE */}

                    <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-3">

                        <select
                            name="type"
                            defaultValue={selectedType}
                            className="w-full bg-transparent text-sm font-medium outline-none"
                        >
                            <option value="ALL">{t.all}</option>
                            <option value="LOST">{t.lost}</option>
                            <option value="FOUND">{t.found}</option>
                        </select>

                        <ChevronDown size={15} className="shrink-0" />

                    </div>

                    {/* SEARCH INPUT */}

                    <div className="flex h-12 items-center gap-3 rounded-xl border border-border px-3">

                        <Search size={19} className="shrink-0 text-primary" />

                        <input
                            name="q"
                            defaultValue={query}
                            placeholder={t.placeholder}
                            className="w-full min-w-0 bg-transparent text-sm outline-none"
                        />

                    </div>

                    {/* DISTRICT */}

                    <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-3">

                        <MapPin size={18} className="shrink-0 text-primary" />

                        <input
                            name="district"
                            defaultValue={district}
                            placeholder={t.district}
                            className="w-full min-w-0 bg-transparent text-sm outline-none"
                        />

                    </div>

                    {/* DATE */}

                    <div className="flex h-12 items-center gap-2 rounded-xl border border-border px-3">

                        <CalendarDays size={18} className="shrink-0 text-primary" />

                        <select
                            name="date"
                            defaultValue={date}
                            className="w-full bg-transparent text-sm outline-none"
                        >
                            <option value="">{t.allDates}</option>
                            <option value="today">{t.today}</option>
                            <option value="week">{t.week}</option>
                            <option value="month">{t.month}</option>
                        </select>

                    </div>

                    {/* SUBMIT */}

                    <button
                        type="submit"
                        className="h-12 rounded-xl bg-primary px-7 text-sm font-bold text-white hover:bg-primary/90"
                    >
                        {t.search}
                    </button>

                </form>

            </section>

            {/* RESULTS */}

            <section className="container-main py-12">

                <div className="mb-7">

                    <h2 className="text-2xl font-extrabold">
                        {resultHeading}
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {totalReports} {t.results}
                    </p>

                </div>

                {reports.length > 0 ? (

                    <>
                        {/* REPORT CARDS */}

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

                                const reportDate = new Date(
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
                                const isLost = report.type === "LOST";

                                return (
                                    <article
                                        key={report.id}
                                        className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                                    >

                                        {/* IMAGE */}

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

                                            <span
                                                className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[10px] font-bold text-white ${isLost
                                                    ? "bg-orange-500"
                                                    : "bg-emerald-600"
                                                    }`}
                                            >
                                                {isLost
                                                    ? t.lostBadge
                                                    : t.foundBadge}
                                            </span>

                                        </div>

                                        {/* DETAILS */}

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
                                                    {reportDate}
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

                        {/* PAGINATION */}

                        {totalPages > 1 && (

                            <div className="mt-12 flex flex-col items-center gap-5">

                                <p className="text-sm text-muted-foreground">
                                    {t.page} {currentPage} {t.of} {totalPages}
                                </p>

                                <div className="flex flex-wrap items-center justify-center gap-2">

                                    {/* PREVIOUS */}

                                    {currentPage > 1 ? (

                                        <Link
                                            href={getPageUrl(currentPage - 1)}
                                            className="flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:bg-primary hover:text-white"
                                        >
                                            <ArrowLeft size={16} />
                                            {t.previous}
                                        </Link>

                                    ) : (

                                        <span className="flex h-10 cursor-not-allowed items-center gap-2 rounded-xl border border-border px-4 text-sm text-muted-foreground opacity-50">
                                            <ArrowLeft size={16} />
                                            {t.previous}
                                        </span>

                                    )}

                                    {/* PAGE NUMBERS */}

                                    {Array.from(
                                        { length: totalPages },
                                        (_, index) => index + 1
                                    )
                                        .filter((pageNumber) => {
                                            return (
                                                pageNumber === 1 ||
                                                pageNumber === totalPages ||
                                                Math.abs(pageNumber - currentPage) <= 1
                                            );
                                        })
                                        .map((pageNumber, index, array) => {

                                            const previousPage = array[index - 1];

                                            return (
                                                <span
                                                    key={pageNumber}
                                                    className="flex items-center gap-2"
                                                >

                                                    {previousPage &&
                                                        pageNumber - previousPage > 1 && (
                                                            <span className="px-1 text-muted-foreground">
                                                                ...
                                                            </span>
                                                        )}

                                                    <Link
                                                        href={getPageUrl(pageNumber)}
                                                        aria-current={
                                                            currentPage === pageNumber
                                                                ? "page"
                                                                : undefined
                                                        }
                                                        className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-bold transition-colors ${currentPage === pageNumber
                                                            ? "border-primary bg-primary text-white"
                                                            : "border-border hover:bg-primary hover:text-white"
                                                            }`}
                                                    >
                                                        {pageNumber}
                                                    </Link>

                                                </span>
                                            );
                                        })}

                                    {/* NEXT */}

                                    {currentPage < totalPages ? (

                                        <Link
                                            href={getPageUrl(currentPage + 1)}
                                            className="flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:bg-primary hover:text-white"
                                        >
                                            {t.next}
                                            <ArrowRight size={16} />
                                        </Link>

                                    ) : (

                                        <span className="flex h-10 cursor-not-allowed items-center gap-2 rounded-xl border border-border px-4 text-sm text-muted-foreground opacity-50">
                                            {t.next}
                                            <ArrowRight size={16} />
                                        </span>

                                    )}

                                </div>

                            </div>

                        )}

                    </>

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
                            href={`/${locale}`}
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white"
                        >
                            <ArrowLeft size={15} />
                            {t.back}
                        </Link>

                    </div>

                )}

            </section>

            {/* FOOTER */}

            <footer className="border-t border-border bg-card">
                <div className="container-main py-6 text-center text-xs text-muted-foreground">
                    © 2026 Lost & Found BD.{" "}
                    {bn
                        ? "সর্বস্বত্ব সংরক্ষিত।"
                        : "All rights reserved."}
                </div>
            </footer>

        </main>
    );
}