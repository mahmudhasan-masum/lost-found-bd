"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

import {
    Search,
    MapPin,
    CalendarDays,
    UserRound,
    Image as ImageIcon,
    ChevronLeft,
    ChevronRight,
    Loader2,
    AlertCircle,
    RefreshCw,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";

type CaseType = "MISSING_PERSON" | "FOUND_PERSON";

type ReportImage = {
    id: string;
    imageUrl: string;
};

type PublicReport = {
    id: string;
    caseType: CaseType;
    status: string;

    person: {
        name: string;
        age: number | null;
        ageIsApproximate: boolean;
        gender: string | null;
        height: string | null;
    };

    location: {
        division: string;
        district: string;
    };

    incidentDate: string;

    images: ReportImage[];

    createdAt: string;
    updatedAt: string;
};

type Pagination = {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
};

type ApiResponse = {
    success: boolean;
    reports?: PublicReport[];
    pagination?: Pagination;
    error?: string;
};

export default function PublicMissingPersonsPage() {
    const locale = useLocale();
    const bn = locale === "bn";

    const [reports, setReports] = useState<PublicReport[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);

    const [search, setSearch] = useState("");
    const [type, setType] = useState("");

    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [reload, setReload] = useState(0);

    const loadReports = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = new URLSearchParams();

            params.set("page", String(page));

            if (search.trim()) {
                params.set("q", search.trim());
            }

            if (type) {
                params.set("type", type);
            }

            const response = await fetch(
                `/api/missing-persons/public?${params.toString()}`,
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            const data: ApiResponse = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error ||
                    (bn
                        ? "রিপোর্ট লোড করা যায়নি।"
                        : "Failed to load reports.")
                );
            }

            setReports(data.reports || []);
            setPagination(data.pagination || null);
        } catch (err) {
            console.error("PUBLIC_REPORTS_ERROR:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "কিছু একটা সমস্যা হয়েছে।"
                        : "Something went wrong."
            );

            setReports([]);
            setPagination(null);
        } finally {
            setLoading(false);
        }
    }, [page, search, type, bn]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadReports();
        }, 350);

        return () => clearTimeout(timer);
    }, [loadReports, reload]);

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleTypeChange = (value: string) => {
        setType(value);
        setPage(1);
    };

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat(
            bn ? "bn-BD" : "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric",
            }
        ).format(new Date(date));
    };

    const getCaseTypeLabel = (caseType: CaseType) => {
        if (caseType === "MISSING_PERSON") {
            return bn ? "নিখোঁজ ব্যক্তি" : "Missing Person";
        }

        return bn ? "পাওয়া ব্যক্তি" : "Found Person";
    };

    const getStatusLabel = (status: string) => {
        if (status === "FOUND") {
            return bn ? "পাওয়া গেছে" : "Found";
        }

        return bn ? "যাচাইকৃত" : "Verified";
    };

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

            {/* ================================= */}
            {/* HERO SECTION */}
            {/* ================================= */}

            <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-800 px-4 py-16 text-white sm:py-20">

                <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-green-300/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl">

                    <div className="mx-auto max-w-3xl text-center">

                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-emerald-100 backdrop-blur">

                            <ShieldCheck size={17} />

                            {bn
                                ? "যাচাইকৃত পাবলিক রিপোর্ট"
                                : "Verified Public Reports"}

                        </div>

                        <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">

                            {bn
                                ? "নিখোঁজ ও পাওয়া ব্যক্তিদের তালিকা"
                                : "Missing & Found Persons"}

                        </h1>

                        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-emerald-100/90 sm:text-base">

                            {bn
                                ? "যাচাইকৃত রিপোর্টগুলো খুঁজে দেখুন। আপনার পরিচিত কাউকে খুঁজে পেলে দায়িত্বশীলভাবে যোগাযোগ করুন।"
                                : "Explore verified reports. If you recognize someone, use the responsible contact process."}

                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-emerald-100">

                            <div className="flex items-center gap-2">
                                <Users size={18} />

                                {bn
                                    ? "সবার জন্য উন্মুক্ত"
                                    : "Publicly accessible"}
                            </div>

                            <div className="flex items-center gap-2">
                                <ShieldCheck size={18} />

                                {bn
                                    ? "গোপনীয়তা যাচাইকৃত"
                                    : "Privacy reviewed"}
                            </div>

                        </div>

                    </div>

                </div>

            </section>


            {/* ================================= */}
            {/* MAIN CONTENT */}
            {/* ================================= */}

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

                {/* PAGE HEADER */}

                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                    <div>

                        <p className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">

                            {bn ? "রিপোর্ট অনুসন্ধান" : "Explore Reports"}

                        </p>

                        <h2 className="mt-2 text-2xl font-black sm:text-3xl">

                            {bn
                                ? "সাম্প্রতিক রিপোর্ট"
                                : "Recent Reports"}

                        </h2>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

                            {bn
                                ? "নাম অথবা জেলা দিয়ে রিপোর্ট খুঁজুন।"
                                : "Search reports by name or district."}

                        </p>

                    </div>

                    {pagination && (
                        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">

                            <Users size={17} />

                            {pagination.total.toLocaleString(
                                bn ? "bn-BD" : "en-US"
                            )}

                            {bn ? "টি রিপোর্ট" : "Reports"}

                        </div>
                    )}

                </div>


                {/* SEARCH AND FILTER */}

                <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">

                    <div className="grid gap-4 md:grid-cols-[1fr_260px]">

                        {/* SEARCH */}

                        <div>

                            <label className="mb-2 block text-sm font-bold">

                                {bn ? "রিপোর্ট খুঁজুন" : "Search Reports"}

                            </label>

                            <div className="relative">

                                <Search
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    maxLength={100}
                                    placeholder={
                                        bn
                                            ? "নাম অথবা জেলা লিখুন..."
                                            : "Search by name or district..."
                                    }
                                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-11 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950"
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => handleSearch("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                                        aria-label="Clear search"
                                    >
                                        <X size={17} />
                                    </button>
                                )}

                            </div>

                        </div>


                        {/* TYPE FILTER */}

                        <div>

                            <label className="mb-2 block text-sm font-bold">

                                {bn ? "রিপোর্টের ধরন" : "Report Type"}

                            </label>

                            <select
                                value={type}
                                onChange={(e) =>
                                    handleTypeChange(e.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950"
                            >

                                <option value="">
                                    {bn ? "সব রিপোর্ট" : "All Reports"}
                                </option>

                                <option value="MISSING_PERSON">
                                    {bn
                                        ? "নিখোঁজ ব্যক্তি"
                                        : "Missing Person"}
                                </option>

                                <option value="FOUND_PERSON">
                                    {bn
                                        ? "পাওয়া ব্যক্তি"
                                        : "Found Person"}
                                </option>

                            </select>

                        </div>

                    </div>


                    {/* ACTIVE FILTER */}

                    {(search || type) && (
                        <div className="mt-4 flex flex-wrap items-center gap-2">

                            <span className="text-xs font-semibold text-slate-500">
                                {bn ? "সক্রিয় ফিল্টার:" : "Active filters:"}
                            </span>

                            {search && (
                                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold dark:bg-slate-800">
                                    {search}
                                </span>
                            )}

                            {type && (
                                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                    {getCaseTypeLabel(type as CaseType)}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setType("");
                                    setPage(1);
                                }}
                                className="ml-auto text-xs font-bold text-red-500 hover:text-red-600"
                            >
                                {bn ? "সব মুছুন" : "Clear All"}
                            </button>

                        </div>
                    )}

                </div>


                {/* ================================= */}
                {/* LOADING */}
                {/* ================================= */}

                {loading && (

                    <div className="flex min-h-72 flex-col items-center justify-center">

                        <Loader2
                            size={38}
                            className="animate-spin text-emerald-600"
                        />

                        <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">

                            {bn
                                ? "রিপোর্ট লোড হচ্ছে..."
                                : "Loading reports..."}

                        </p>

                    </div>

                )}


                {/* ================================= */}
                {/* ERROR */}
                {/* ================================= */}

                {!loading && error && (

                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">

                        <AlertCircle
                            size={38}
                            className="mx-auto text-red-500"
                        />

                        <h3 className="mt-4 text-lg font-bold text-red-700 dark:text-red-400">

                            {bn
                                ? "রিপোর্ট লোড করা যায়নি"
                                : "Unable to Load Reports"}

                        </h3>

                        <p className="mt-2 text-sm text-red-600 dark:text-red-300">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => setReload((prev) => prev + 1)}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                        >

                            <RefreshCw size={17} />

                            {bn ? "আবার চেষ্টা করুন" : "Try Again"}

                        </button>

                    </div>

                )}


                {/* ================================= */}
                {/* REPORT GRID */}
                {/* ================================= */}

                {!loading && !error && reports.length > 0 && (

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {reports.map((report) => {

                            const image = report.images?.[0];

                            return (

                                <article
                                    key={report.id}
                                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                                >

                                    {/* IMAGE */}

                                    <div className="relative h-60 overflow-hidden bg-slate-100 dark:bg-slate-800">

                                        {image ? (

                                            <img
                                                src={image.imageUrl}
                                                alt={
                                                    bn
                                                        ? "রিপোর্টের ছবি"
                                                        : "Report image"
                                                }
                                                loading="lazy"
                                                referrerPolicy="no-referrer"
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />

                                        ) : (

                                            <div className="flex h-full flex-col items-center justify-center text-slate-400">

                                                <ImageIcon size={42} />

                                                <span className="mt-3 text-sm font-medium">
                                                    {bn
                                                        ? "কোনো ছবি নেই"
                                                        : "No image available"}
                                                </span>

                                            </div>

                                        )}


                                        {/* CASE TYPE BADGE */}

                                        <div className="absolute left-3 top-3">

                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${report.caseType === "MISSING_PERSON"
                                                        ? "bg-amber-500 text-white"
                                                        : "bg-blue-600 text-white"
                                                    }`}
                                            >
                                                {getCaseTypeLabel(report.caseType)}
                                            </span>

                                        </div>


                                        {/* VERIFIED BADGE */}

                                        <div className="absolute right-3 top-3">

                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">

                                                <ShieldCheck size={13} />

                                                {getStatusLabel(report.status)}

                                            </span>

                                        </div>


                                        {/* IMAGE COUNT */}

                                        {report.images.length > 1 && (

                                            <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">

                                                <ImageIcon size={14} />

                                                {report.images.length}

                                            </div>

                                        )}

                                    </div>


                                    {/* CARD CONTENT */}

                                    <div className="p-5">

                                        <h3 className="truncate text-xl font-black">

                                            {report.person.name}

                                        </h3>


                                        {/* PERSON INFO */}

                                        <div className="mt-4 flex flex-wrap gap-2">

                                            {report.person.age !== null && (

                                                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">

                                                    <UserRound
                                                        size={13}
                                                        className="mr-1 inline"
                                                    />

                                                    {report.person.age}

                                                    {report.person.ageIsApproximate
                                                        ? bn
                                                            ? " বছর (আনুমানিক)"
                                                            : " years (approx.)"
                                                        : bn
                                                            ? " বছর"
                                                            : " years"}

                                                </span>

                                            )}

                                            {report.person.gender && (

                                                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">

                                                    {report.person.gender}

                                                </span>

                                            )}

                                        </div>


                                        {/* LOCATION */}

                                        <div className="mt-5 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">

                                            <MapPin
                                                size={17}
                                                className="mt-0.5 shrink-0 text-emerald-600"
                                            />

                                            <span className="line-clamp-1">

                                                {report.location.district},{" "}
                                                {report.location.division}

                                            </span>

                                        </div>


                                        {/* INCIDENT DATE */}

                                        <div className="mt-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">

                                            <CalendarDays
                                                size={17}
                                                className="shrink-0 text-emerald-600"
                                            />

                                            <span>

                                                {bn
                                                    ? "ঘটনার তারিখ:"
                                                    : "Incident date:"}{" "}

                                                {formatDate(report.incidentDate)}

                                            </span>

                                        </div>


                                        {/* DETAILS BUTTON */}

                                        <Link
                                            href={`/${locale}/missing-persons/${encodeURIComponent(report.id)}`}
                                            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                                        >

                                            {bn
                                                ? "বিস্তারিত দেখুন"
                                                : "View Details"}

                                            <ChevronRight size={18} />

                                        </Link>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                )}


                {/* ================================= */}
                {/* EMPTY STATE */}
                {/* ================================= */}

                {!loading && !error && reports.length === 0 && (

                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">

                            <Search size={30} />

                        </div>

                        <h3 className="mt-5 text-xl font-black">

                            {bn
                                ? "কোনো রিপোর্ট পাওয়া যায়নি"
                                : "No Reports Found"}

                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">

                            {bn
                                ? "তোমার অনুসন্ধানের সঙ্গে মিলে এমন কোনো পাবলিক রিপোর্ট পাওয়া যায়নি। অন্য নাম বা জেলা দিয়ে চেষ্টা করো।"
                                : "No public reports match your search. Try another name or district."}

                        </p>

                        {(search || type) && (

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setType("");
                                    setPage(1);
                                }}
                                className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                            >

                                {bn ? "সব রিপোর্ট দেখুন" : "View All Reports"}

                            </button>

                        )}

                    </div>

                )}


                {/* ================================= */}
                {/* PAGINATION */}
                {/* ================================= */}

                {!loading &&
                    !error &&
                    reports.length > 0 &&
                    pagination &&
                    pagination.totalPages > 1 && (

                        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row">

                            <p className="text-sm text-slate-500 dark:text-slate-400">

                                {bn
                                    ? `মোট ${pagination.total.toLocaleString("bn-BD")} টি রিপোর্টের মধ্যে পৃষ্ঠা ${pagination.page.toLocaleString("bn-BD")} / ${pagination.totalPages.toLocaleString("bn-BD")}`
                                    : `Page ${pagination.page} of ${pagination.totalPages} · ${pagination.total} reports`}

                            </p>


                            <div className="flex items-center gap-2">

                                <button
                                    type="button"
                                    disabled={!pagination.hasPreviousPage}
                                    onClick={() =>
                                        setPage((prev) => Math.max(1, prev - 1))
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                                >

                                    <ChevronLeft size={17} />

                                    {bn ? "আগের পৃষ্ঠা" : "Previous"}

                                </button>


                                <button
                                    type="button"
                                    disabled={!pagination.hasNextPage}
                                    onClick={() =>
                                        setPage((prev) => prev + 1)
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >

                                    {bn ? "পরের পৃষ্ঠা" : "Next"}

                                    <ChevronRight size={17} />

                                </button>

                            </div>

                        </div>

                    )}

            </section>


            {/* ================================= */}
            {/* PRIVACY NOTICE */}
            {/* ================================= */}

            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">

                <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:p-6">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">

                        <ShieldCheck size={25} />

                    </div>

                    <div>

                        <h3 className="font-black text-emerald-950 dark:text-emerald-200">

                            {bn
                                ? "গোপনীয়তা ও নিরাপত্তা"
                                : "Privacy & Safety"}

                        </h3>

                        <p className="mt-1 text-sm leading-7 text-emerald-800 dark:text-emerald-300">

                            {bn
                                ? "এখানে শুধুমাত্র যাচাইকৃত এবং প্রকাশের অনুমতিপ্রাপ্ত রিপোর্ট দেখানো হয়। কোনো ব্যক্তির ব্যক্তিগত যোগাযোগের তথ্য এখানে প্রকাশ করা হয় না।"
                                : "Only verified reports approved for public display appear here. Private contact information is never displayed publicly."}

                        </p>

                    </div>

                </div>

            </section>

        </main>
    );
}