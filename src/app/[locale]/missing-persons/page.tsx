import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { headers } from "next/headers";

import {
    UserRoundSearch,
    Search,
    MapPin,
    CalendarDays,
    ArrowRight,
    Plus,
    ShieldCheck,
    LockKeyhole,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    FileText,
    Clock,
    CheckCircle2,
    XCircle,
    UserRound,
    Filter,
} from "lucide-react";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

type PageProps = {
    searchParams: Promise<{
        q?: string;
        type?: string;
        page?: string;
    }>;
};

type MissingPersonReport = {
    id: string;
    caseType: "MISSING_PERSON" | "FOUND_PERSON";
    status: string;
    personName: string;
    age: number | null;
    ageIsApproximate: boolean;
    gender: string | null;
    location: {
        division: string | null;
        district: string | null;
        upazila: string | null;
    };
    incidentDate: string;
    createdAt: string;
    updatedAt: string;
};

type ListResponse = {
    success: boolean;
    reports: MissingPersonReport[];
    pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
};

const CASE_TYPES = [
    { value: "all", bn: "সব রিপোর্ট", en: "All Reports" },
    { value: "MISSING_PERSON", bn: "নিখোঁজ ব্যক্তি", en: "Missing Person" },
    { value: "FOUND_PERSON", bn: "পাওয়া ব্যক্তি", en: "Found Person" },
];

function formatDate(date: string, bn: boolean) {
    return new Intl.DateTimeFormat(bn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(date));
}

function getStatusInfo(status: string, bn: boolean) {
    const statuses: Record<
        string,
        {
            label: string;
            className: string;
            icon: typeof Clock;
        }
    > = {
        PENDING: {
            label: bn ? "অনুমোদনের অপেক্ষায়" : "Pending Review",
            className:
                "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
            icon: Clock,
        },
        UNDER_REVIEW: {
            label: bn ? "যাচাই চলছে" : "Under Review",
            className:
                "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
            icon: FileText,
        },
        VERIFIED: {
            label: bn ? "যাচাইকৃত" : "Verified",
            className:
                "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
            icon: CheckCircle2,
        },
        FOUND: {
            label: bn ? "ব্যক্তিকে পাওয়া গেছে" : "Person Found",
            className:
                "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
            icon: CheckCircle2,
        },
        REJECTED: {
            label: bn ? "প্রত্যাখ্যাত" : "Rejected",
            className:
                "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
            icon: XCircle,
        },
        CLOSED: {
            label: bn ? "বন্ধ" : "Closed",
            className:
                "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
            icon: LockKeyhole,
        },
    };

    return (
        statuses[status] || {
            label: status,
            className: "bg-muted text-muted-foreground",
            icon: Clock,
        }
    );
}

export default async function MyMissingPersonReportsPage({
    searchParams,
}: PageProps) {
    const locale = await getLocale();
    const bn = locale === "bn";
    const params = await searchParams;

    const query = params.q?.trim() || "";
    const selectedType = params.type || "all";

    const currentPage = Math.max(
        1,
        Number.parseInt(params.page || "1", 10) || 1
    );

    const t = {
        home: bn ? "হোম" : "Home",
        lost: bn ? "হারানো জিনিস" : "Lost Items",
        found: bn ? "পাওয়া জিনিস" : "Found Items",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        how: bn ? "যেভাবে কাজ করে" : "How It Works",
        contact: bn ? "যোগাযোগ" : "Contact",

        badge: bn ? "আপনার রিপোর্টসমূহ" : "Your Reports",

        heading: bn
            ? "আমার জমা দেওয়া রিপোর্ট"
            : "My Submitted Reports",

        subtitle: bn
            ? "আপনার জমা দেওয়া নিখোঁজ ও পাওয়া ব্যক্তির রিপোর্টগুলো এখানে দেখতে পারবেন। প্রতিটি রিপোর্টের বর্তমান অবস্থা দেখুন।"
            : "View your submitted missing and found person reports and track their current status.",

        search: bn ? "নাম দিয়ে খুঁজুন" : "Search by name",

        type: bn ? "রিপোর্টের ধরন" : "Report Type",

        searchButton: bn ? "খুঁজুন" : "Search",

        results: bn ? "আপনার রিপোর্টের তালিকা" : "Your Report List",

        resultSubtitle: bn
            ? "আপনার জমা দেওয়া সব রিপোর্ট এখানে দেখানো হচ্ছে।"
            : "All reports submitted by your account are listed here.",

        empty: bn ? "কোনো রিপোর্ট পাওয়া যায়নি" : "No Reports Found",

        emptyText: bn
            ? "আপনি এখনো কোনো রিপোর্ট জমা দেননি অথবা এই ফিল্টারে কোনো রিপোর্ট নেই।"
            : "You have not submitted any reports yet, or no reports match your filters.",

        clear: bn ? "ফিল্টার মুছুন" : "Clear Filters",

        create: bn ? "নতুন রিপোর্ট জমা দিন" : "Submit New Report",

        total: bn ? "মোট রিপোর্ট:" : "Total Reports:",

        previous: bn ? "আগের পৃষ্ঠা" : "Previous",

        next: bn ? "পরের পৃষ্ঠা" : "Next",

        page: bn ? "পৃষ্ঠা" : "Page",

        of: bn ? "এর মধ্যে" : "of",

        missingType: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",

        foundType: bn ? "পাওয়া ব্যক্তি" : "Found Person",

        unknownAge: bn ? "উল্লেখ নেই" : "Not specified",

        age: bn ? "বয়স:" : "Age:",

        approximate: bn ? "(আনুমানিক)" : "(Approx.)",

        location: bn ? "অবস্থান" : "Location",

        incidentDate: bn ? "ঘটনার তারিখ" : "Incident Date",

        submitted: bn ? "জমা দেওয়ার তারিখ" : "Submitted Date",

        status: bn ? "বর্তমান অবস্থা" : "Current Status",

        noLocation: bn ? "স্থান উল্লেখ নেই" : "Location unavailable",

        privacy: bn ? "আপনার তথ্য সুরক্ষিত" : "Your Information Is Protected",

        privacyText: bn
            ? "আপনার রিপোর্টের ব্যক্তিগত যোগাযোগের তথ্য অন্য ইউজারদের দেখানো হয় না।"
            : "Your private contact information is not displayed to other users.",

        verification: bn ? "রিপোর্ট যাচাই" : "Report Verification",

        verificationText: bn
            ? "প্রকাশের আগে রিপোর্টগুলো দায়িত্বশীলভাবে যাচাই করা হয়। যাচাই সম্পন্ন না হওয়া পর্যন্ত রিপোর্টটি পাবলিক তালিকায় দেখানো হবে না।"
            : "Reports are reviewed responsibly before public display. A report will not appear in the public listing until verification is complete.",

        error: bn
            ? "আপনার রিপোর্টগুলো লোড করা যায়নি। পরে আবার চেষ্টা করুন।"
            : "Could not load your reports. Please try again later.",

        ctaTitle: bn
            ? "নতুন কোনো রিপোর্ট জমা দিতে চান?"
            : "Want to Submit Another Report?",

        ctaText: bn
            ? "নিখোঁজ বা পাওয়া ব্যক্তির তথ্য দায়িত্বশীলভাবে জমা দিন।"
            : "Submit information about a missing or found person responsibly.",
    };

    // =====================================
    // FETCH MY REPORTS
    // =====================================

    let reports: MissingPersonReport[] = [];

    let pagination: ListResponse["pagination"] = {
        page: currentPage,
        pageSize: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
    };

    let hasError = false;

    try {
        const requestHeaders = await headers();

        const host =
            requestHeaders.get("x-forwarded-host") ||
            requestHeaders.get("host");

        const protocol =
            requestHeaders.get("x-forwarded-proto") ||
            (process.env.NODE_ENV === "development" ? "http" : "https");

        if (!host) {
            throw new Error("Request host not found");
        }

        const apiUrl = new URL(
            "/api/missing-persons/list",
            `${protocol}://${host}`
        );

        apiUrl.searchParams.set("page", String(currentPage));

        if (query) {
            apiUrl.searchParams.set("q", query);
        }

        if (selectedType !== "all") {
            apiUrl.searchParams.set("type", selectedType);
        }

        const cookie = requestHeaders.get("cookie");

        const response = await fetch(apiUrl.toString(), {
            cache: "no-store",
            headers: cookie
                ? {
                    Cookie: cookie,
                }
                : undefined,
        });

        if (response.status === 401) {
            redirect(`/${locale}/login?callbackUrl=/${locale}/missing-persons/my-reports`);
        }

        if (!response.ok) {
            throw new Error("Failed to fetch my missing person reports");
        }

        const data = (await response.json()) as ListResponse;

        if (!data.success || !Array.isArray(data.reports)) {
            throw new Error("Invalid API response");
        }

        reports = data.reports;
        pagination = data.pagination;
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "digest" in error &&
            typeof error.digest === "string" &&
            error.digest.startsWith("NEXT_REDIRECT")
        ) {
            throw error;
        }

        console.error("My missing person reports error:", error);

        hasError = true;
    }

    // =====================================
    // PAGINATION URL
    // =====================================

    function getPageUrl(page: number) {
        const search = new URLSearchParams();

        if (query) {
            search.set("q", query);
        }

        if (selectedType !== "all") {
            search.set("type", selectedType);
        }

        search.set("page", String(page));

        return `/${locale}/missing-persons/my-reports?${search.toString()}`;
    }

    return (
        <main className="min-h-screen bg-background text-foreground">

            {/* Navbar */}
            <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                    <Link href={`/${locale}`} className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                            <UserRoundSearch size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight">
                                Lost & Found{" "}
                                <span className="text-emerald-600">BD</span>
                            </h1>

                            <p className="text-[10px] font-medium text-muted-foreground">
                                {bn
                                    ? "বাংলাদেশের সহযোগিতামূলক প্ল্যাটফর্ম"
                                    : "Bangladesh Community Platform"}
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-6 lg:flex">
                        <Link
                            href={`/${locale}`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.home}
                        </Link>

                        <Link
                            href={`/${locale}/lost`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.lost}
                        </Link>

                        <Link
                            href={`/${locale}/found`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.found}
                        </Link>

                        <Link
                            href={`/${locale}/missing-persons`}
                            className="text-sm font-bold text-emerald-600"
                        >
                            {t.missing}
                        </Link>

                        <Link
                            href={`/${locale}/how-it-works`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.how}
                        </Link>

                        <Link
                            href={`/${locale}/contact`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.contact}
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />

                        <Link
                            href={`/${locale}/missing-persons/my-reports`}
                            className="hidden rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white sm:inline-flex"
                        >
                            {bn ? "আমার রিপোর্ট" : "My Reports"}
                        </Link>

                        <MobileMenu locale={locale} bn={bn} />
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden bg-emerald-950 text-white">

                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

                <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">

                    <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                        <FileText size={17} />
                        {t.badge}
                    </div>

                    <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                        {t.heading}
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                        {t.subtitle}
                    </p>

                    <Link
                        href={`/${locale}/missing-persons/create`}
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400"
                    >
                        <Plus size={18} />
                        {t.create}
                    </Link>
                </div>
            </section>

            {/* Search and Filter */}
            <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">

                <form
                    action={`/${locale}/missing-persons/my-reports`}
                    method="GET"
                    className="rounded-2xl border border-border bg-card p-5 shadow-lg"
                >
                    <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_auto]">

                        <div>
                            <label className="mb-2 block text-xs font-bold text-muted-foreground">
                                {t.search}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4">
                                <Search size={19} className="text-emerald-600" />

                                <input
                                    name="q"
                                    defaultValue={query}
                                    placeholder={t.search}
                                    maxLength={100}
                                    className="w-full bg-transparent text-sm outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-bold text-muted-foreground">
                                {t.type}
                            </label>

                            <div className="relative">
                                <Filter
                                    size={17}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                                />

                                <select
                                    name="type"
                                    defaultValue={selectedType}
                                    className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
                                >
                                    {CASE_TYPES.map((item) => (
                                        <option
                                            key={item.value}
                                            value={item.value}
                                        >
                                            {bn ? item.bn : item.en}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-end">
                            <button
                                type="submit"
                                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white transition hover:bg-emerald-700 md:w-auto"
                            >
                                <Search size={17} />
                                {t.searchButton}
                            </button>
                        </div>
                    </div>
                </form>
            </section>

            {/* Reports */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

                <div className="mb-8">

                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-600">
                        <UserRoundSearch size={18} />
                        {t.badge}
                    </div>

                    <h2 className="text-2xl font-extrabold sm:text-3xl">
                        {t.results}
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {t.resultSubtitle}
                    </p>

                    {!hasError && (
                        <p className="mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            {t.total} {pagination.total}
                        </p>
                    )}
                </div>

                {hasError ? (

                    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-12 text-center dark:border-red-900 dark:bg-red-950/20">

                        <AlertTriangle
                            size={40}
                            className="mx-auto text-red-500"
                        />

                        <h3 className="mt-4 text-lg font-bold">
                            {t.error}
                        </h3>
                    </div>

                ) : reports.length > 0 ? (

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {reports.map((report) => {

                            const statusInfo = getStatusInfo(
                                report.status,
                                bn
                            );

                            const StatusIcon = statusInfo.icon;

                            return (
                                <article
                                    key={report.id}
                                    className="group overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >

                                    {/* Card Header */}
                                    <div className="relative flex h-44 items-center justify-center overflow-hidden bg-emerald-50 dark:bg-emerald-950/40">

                                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                                            <UserRound size={48} />
                                        </div>

                                        <div className="absolute left-4 top-4 rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white">
                                            {report.caseType === "FOUND_PERSON"
                                                ? t.foundType
                                                : t.missingType}
                                        </div>

                                        <div className="absolute bottom-4 right-4 rounded-lg bg-background/90 px-3 py-1.5 text-xs font-semibold text-foreground">
                                            #{report.id.slice(0, 8)}
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-5">

                                        <h3 className="text-lg font-bold">
                                            {report.personName}
                                        </h3>

                                        <p className="mt-2 text-sm text-muted-foreground">
                                            {t.age}{" "}

                                            {report.age !== null
                                                ? `${report.age}${bn ? " বছর" : " years"}`
                                                : t.unknownAge}

                                            {report.ageIsApproximate && (
                                                <span className="ml-1">
                                                    {t.approximate}
                                                </span>
                                            )}
                                        </p>

                                        {/* Status */}
                                        <div className="mt-4 border-t border-border pt-4">

                                            <p className="mb-2 text-xs font-semibold text-muted-foreground">
                                                {t.status}
                                            </p>

                                            <span
                                                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${statusInfo.className}`}
                                            >
                                                <StatusIcon size={15} />
                                                {statusInfo.label}
                                            </span>
                                        </div>

                                        {/* Location and Date */}
                                        <div className="mt-4 space-y-3 border-t border-border pt-4">

                                            <div className="flex items-start gap-2 text-xs text-muted-foreground">
                                                <MapPin
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-emerald-600"
                                                />

                                                <span>
                                                    {report.location.district ||
                                                        t.noLocation}

                                                    {report.location.upazila
                                                        ? `, ${report.location.upazila}`
                                                        : ""}
                                                </span>
                                            </div>

                                            <div className="flex items-start gap-2 text-xs text-muted-foreground">
                                                <CalendarDays
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-emerald-600"
                                                />

                                                <span>
                                                    {t.incidentDate}:{" "}
                                                    {formatDate(
                                                        report.incidentDate,
                                                        bn
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex items-start gap-2 text-xs text-muted-foreground">
                                                <Clock
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-emerald-600"
                                                />

                                                <span>
                                                    {t.submitted}:{" "}
                                                    {formatDate(
                                                        report.createdAt,
                                                        bn
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Privacy Notice */}
                                        {/* Privacy Notice */}
                                        <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                            <LockKeyhole
                                                size={17}
                                                className="shrink-0"
                                            />

                                            {bn
                                                ? "আপনার ব্যক্তিগত যোগাযোগের তথ্য সুরক্ষিত।"
                                                : "Your private contact information is protected."}
                                        </div>

                                        {/* View Details Button */}
                                        <Link
                                            href={`/${locale}/missing-persons/my-reports/${encodeURIComponent(report.id)}`}
                                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                                        >
                                            <FileText size={18} />

                                            {bn ? "বিস্তারিত দেখুন" : "View Details"}

                                            <ArrowRight size={17} />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                ) : (

                    <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-16 text-center">

                        <FileText
                            size={45}
                            className="mx-auto text-muted-foreground"
                        />

                        <h3 className="mt-5 text-xl font-bold">
                            {t.empty}
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                            {t.emptyText}
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">

                            <Link
                                href={`/${locale}/missing-persons/my-reports`}
                                className="inline-flex rounded-full border border-border px-6 py-3 text-sm font-bold transition hover:bg-accent"
                            >
                                {t.clear}
                            </Link>

                            <Link
                                href={`/${locale}/missing-persons/create`}
                                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                            >
                                <Plus size={17} />
                                {t.create}
                            </Link>
                        </div>
                    </div>
                )}

                {/* Pagination */}
                {!hasError && pagination.totalPages > 1 && (

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">

                        {pagination.hasPreviousPage ? (
                            <Link
                                href={getPageUrl(currentPage - 1)}
                                className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent"
                            >
                                <ChevronLeft size={17} />
                                {t.previous}
                            </Link>
                        ) : (
                            <span className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground opacity-50">
                                <ChevronLeft size={17} />
                                {t.previous}
                            </span>
                        )}

                        <span className="text-sm font-medium text-muted-foreground">
                            {t.page} {pagination.page} {t.of}{" "}
                            {pagination.totalPages}
                        </span>

                        {pagination.hasNextPage ? (
                            <Link
                                href={getPageUrl(currentPage + 1)}
                                className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent"
                            >
                                {t.next}
                                <ChevronRight size={17} />
                            </Link>
                        ) : (
                            <span className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground opacity-50">
                                {t.next}
                                <ChevronRight size={17} />
                            </span>
                        )}
                    </div>
                )}
            </section>

            {/* Privacy and Verification */}
            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">

                <div className="grid gap-6 md:grid-cols-2">

                    <div className="rounded-2xl border border-border bg-card p-7">

                        <LockKeyhole
                            size={30}
                            className="text-emerald-600"
                        />

                        <h3 className="mt-5 text-xl font-bold">
                            {t.privacy}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            {t.privacyText}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-7">

                        <ShieldCheck
                            size={30}
                            className="text-emerald-600"
                        />

                        <h3 className="mt-5 text-xl font-bold">
                            {t.verification}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            {t.verificationText}
                        </p>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">

                <div className="rounded-3xl bg-emerald-950 px-6 py-12 text-white sm:px-12">

                    <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">

                        <div className="max-w-2xl">

                            <h2 className="text-2xl font-extrabold sm:text-3xl">
                                {t.ctaTitle}
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-emerald-100/80">
                                {t.ctaText}
                            </p>
                        </div>

                        <Link
                            href={`/${locale}/missing-persons/create`}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-500 px-7 py-4 text-sm font-bold text-white transition hover:bg-emerald-400"
                        >
                            <Plus size={18} />
                            {t.create}
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-emerald-950 text-white">

                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">

                    <div>
                        <Link
                            href={`/${locale}`}
                            className="flex items-center gap-2"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
                                <UserRoundSearch size={22} />
                            </div>

                            <span className="text-lg font-extrabold">
                                Lost & Found BD
                            </span>
                        </Link>

                        <p className="mt-5 text-sm leading-7 text-emerald-100/70">
                            {bn
                                ? "হারানো জিনিস খুঁজে পেতে এবং পাওয়া জিনিস প্রকৃত মালিকের কাছে ফিরিয়ে দিতে বাংলাদেশের মানুষের জন্য একটি সহযোগিতামূলক প্ল্যাটফর্ম।"
                                : "A community platform helping people across Bangladesh find lost belongings and return found items to their rightful owners."}
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">
                            {bn ? "গুরুত্বপূর্ণ লিংক" : "Quick Links"}
                        </h3>

                        <div className="flex flex-col gap-3 text-sm text-emerald-100/70">
                            <Link href={`/${locale}`} className="hover:text-white">
                                {t.home}
                            </Link>

                            <Link href={`/${locale}/lost`} className="hover:text-white">
                                {t.lost}
                            </Link>

                            <Link href={`/${locale}/found`} className="hover:text-white">
                                {t.found}
                            </Link>

                            <Link href={`/${locale}/missing-persons`} className="hover:text-white">
                                {t.missing}
                            </Link>

                            <Link href={`/${locale}/missing-persons/my-reports`} className="hover:text-white">
                                {bn ? "আমার রিপোর্ট" : "My Reports"}
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">
                            {bn ? "সহায়তা" : "Support"}
                        </h3>

                        <div className="flex flex-col gap-3 text-sm text-emerald-100/70">
                            <Link href={`/${locale}/how-it-works`} className="hover:text-white">
                                {t.how}
                            </Link>

                            <Link href={`/${locale}/contact`} className="hover:text-white">
                                {t.contact}
                            </Link>

                            <Link href={`/${locale}/privacy`} className="hover:text-white">
                                {bn ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
                            </Link>

                            <Link href={`/${locale}/terms`} className="hover:text-white">
                                {bn ? "শর্তাবলি" : "Terms & Conditions"}
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">
                            {bn ? "নিরাপদ প্ল্যাটফর্ম" : "Safe Platform"}
                        </h3>

                        <div className="flex items-start gap-3 text-sm leading-7 text-emerald-100/70">
                            <ShieldCheck
                                size={22}
                                className="mt-1 shrink-0 text-emerald-400"
                            />

                            <p>{t.privacyText}</p>
                        </div>

                        <div className="mt-5">
                            <ThemeToggle />
                        </div>
                    </div>
                </div>

                <div className="border-t border-emerald-800/60">

                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-emerald-100/60 sm:flex-row sm:px-6 lg:px-8">

                        <p>
                            © 2026 Lost & Found BD.{" "}
                            {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                        </p>

                        <p>
                            {bn
                                ? "মানুষের জন্য, মানুষের পাশে।"
                                : "Together, helping people."}
                        </p>
                    </div>
                </div>
            </footer>
        </main>
    );
}