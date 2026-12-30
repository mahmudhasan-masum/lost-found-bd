
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
    Search,
    UserRoundSearch,
    Users,
    MapPin,
    CalendarDays,
    Clock,
    ShieldCheck,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Filter,
    AlertCircle,
    X,
    Eye,
} from "lucide-react";

type Report = {
    id: string;
    caseType: "MISSING_PERSON" | "FOUND_PERSON";
    status:
    | "PENDING"
    | "UNDER_REVIEW"
    | "VERIFIED"
    | "FOUND"
    | "CLOSED"
    | "REJECTED";
    personName: string;
    age: number | null;
    ageIsApproximate: boolean;
    gender: string | null;
    location: {
        division: string;
        district: string;
        upazila: string;
        lastSeenArea: string;
    };
    reporter: {
        name: string;
        relationship: string;
    };
    consentToPublish: boolean;
    privacyReviewed: boolean;
    incidentDate: string;
    createdAt: string;
    updatedAt: string;
};

type ApiResponse = {
    success: boolean;
    reports?: Report[];
    pagination?: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
    error?: string;
};

const STATUSES = [
    "ALL",
    "PENDING",
    "UNDER_REVIEW",
    "VERIFIED",
    "FOUND",
    "REJECTED",
    "CLOSED",
] as const;

const TYPES = [
    "ALL",
    "MISSING_PERSON",
    "FOUND_PERSON",
] as const;

export default function AdminMissingPersonsPage() {
    const locale = useLocale();
    const isBn = locale === "bn";

    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [type, setType] = useState("ALL");
    const [status, setStatus] = useState("ALL");
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
    });

    const text = {
        title: isBn ? "মিসিং পারসন ম্যানেজমেন্ট" : "Missing Person Management",
        subtitle: isBn
            ? "নিখোঁজ ও পাওয়া ব্যক্তির রিপোর্ট পরিচালনা ও পর্যালোচনা করুন।"
            : "Manage and review missing and found person reports.",
        total: isBn ? "মোট রিপোর্ট" : "Total Reports",
        missing: isBn ? "নিখোঁজ ব্যক্তি" : "Missing Persons",
        found: isBn ? "পাওয়া ব্যক্তি" : "Found Persons",
        pending: isBn ? "অপেক্ষমাণ" : "Pending",
        search: isBn ? "নাম, জেলা বা উপজেলা দিয়ে খুঁজুন..." : "Search name, district or upazila...",
        all: isBn ? "সব রিপোর্ট" : "All Reports",
        allTypes: isBn ? "সব ধরনের রিপোর্ট" : "All Types",
        missingType: isBn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        foundType: isBn ? "পাওয়া ব্যক্তি" : "Found Person",
        filterStatus: isBn ? "স্ট্যাটাস" : "Status",
        filterType: isBn ? "রিপোর্টের ধরন" : "Report Type",
        loading: isBn ? "রিপোর্ট লোড হচ্ছে..." : "Loading reports...",
        empty: isBn ? "কোনো রিপোর্ট পাওয়া যায়নি।" : "No reports found.",
        retry: isBn ? "আবার চেষ্টা করুন" : "Try Again",
        previous: isBn ? "আগের পৃষ্ঠা" : "Previous",
        next: isBn ? "পরের পৃষ্ঠা" : "Next",
        page: isBn ? "পৃষ্ঠা" : "Page",
        of: isBn ? "এর" : "of",
        age: isBn ? "বয়স" : "Age",
        unknown: isBn ? "উল্লেখ নেই" : "Not provided",
        reporter: isBn ? "রিপোর্টকারী" : "Reporter",
        incident: isBn ? "ঘটনার তারিখ" : "Incident Date",
        submitted: isBn ? "জমা হয়েছে" : "Submitted",
        privacy: isBn ? "প্রাইভেসি পর্যালোচনা" : "Privacy Review",
        approved: isBn ? "পর্যালোচিত" : "Reviewed",
        notApproved: isBn ? "পর্যালোচনা বাকি" : "Review Required",
        clear: isBn ? "ফিল্টার মুছুন" : "Clear Filters",
        refresh: isBn ? "রিফ্রেশ" : "Refresh",
        details: isBn ? "বিস্তারিত দেখুন" : "View Details",
    };

    const statusLabels: Record<string, string> = {
        ALL: text.all,
        PENDING: isBn ? "অপেক্ষমাণ" : "Pending",
        UNDER_REVIEW: isBn ? "পর্যালোচনায়" : "Under Review",
        VERIFIED: isBn ? "ভেরিফাইড" : "Verified",
        FOUND: isBn ? "পাওয়া গেছে" : "Found",
        REJECTED: isBn ? "বাতিল" : "Rejected",
        CLOSED: isBn ? "বন্ধ" : "Closed",
    };

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat(
            isBn ? "bn-BD" : "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric",
            }
        ).format(new Date(date));
    };

    const numberFormat = (value: number) =>
        value.toLocaleString(isBn ? "bn-BD" : "en-US");

    const fetchReports = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(page),
            });

            if (search.trim()) {
                params.set("q", search.trim());
            }

            if (type !== "ALL") {
                params.set("type", type);
            }

            if (status !== "ALL") {
                params.set("status", status);
            }

            const response = await fetch(
                `/api/admin/missing-persons?${params.toString()}`,
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            const data: ApiResponse = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || "Failed to load reports."
                );
            }

            setReports(data.reports || []);

            setPagination(
                data.pagination || {
                    page: 1,
                    pageSize: 12,
                    total: 0,
                    totalPages: 0,
                    hasNextPage: false,
                    hasPreviousPage: false,
                }
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search, type, status]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchReports();
        }, search ? 400 : 0);

        return () => clearTimeout(timer);
    }, [fetchReports, search]);

    const clearFilters = () => {
        setSearch("");
        setType("ALL");
        setStatus("ALL");
        setPage(1);
    };

    const getStatusStyle = (value: string) => {
        switch (value) {
            case "PENDING":
                return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";

            case "UNDER_REVIEW":
                return "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300";

            case "VERIFIED":
                return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";

            case "FOUND":
                return "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300";

            case "REJECTED":
                return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300";

            default:
                return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
        }
    };

    const missingCount = reports.filter(
        (item) => item.caseType === "MISSING_PERSON"
    ).length;

    const foundCount = reports.filter(
        (item) => item.caseType === "FOUND_PERSON"
    ).length;

    const pendingCount = reports.filter(
        (item) => item.status === "PENDING"
    ).length;

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                            <UserRoundSearch size={18} />
                            Admin / {text.title}
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            {text.title}
                        </h1>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            {text.subtitle}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchReports}
                        disabled={loading}
                        className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        {text.refresh}
                    </button>
                </div>

                {/* Statistics */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            title: text.total,
                            value: pagination.total,
                            icon: Users,
                            color: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
                        },
                        {
                            title: text.missing,
                            value: missingCount,
                            icon: UserRoundSearch,
                            color: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
                        },
                        {
                            title: text.found,
                            value: foundCount,
                            icon: ShieldCheck,
                            color: "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400",
                        },
                        {
                            title: text.pending,
                            value: pendingCount,
                            icon: Clock,
                            color: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                                        <Icon size={23} />
                                    </div>

                                    <span className="text-3xl font-bold text-slate-900 dark:text-white">
                                        {numberFormat(item.value)}
                                    </span>
                                </div>

                                <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">
                                    {item.title}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Filters */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <Filter size={18} className="text-emerald-600" />
                            {isBn ? "রিপোর্ট ফিল্টার" : "Report Filters"}
                        </h2>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-red-600"
                        >
                            <X size={14} />
                            {text.clear}
                        </button>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-3">
                        {/* Search */}
                        <div className="relative">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder={text.search}
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>

                        {/* Type */}
                        <select
                            value={type}
                            onChange={(event) => {
                                setType(event.target.value);
                                setPage(1);
                            }}
                            className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                            {TYPES.map((value) => (
                                <option key={value} value={value}>
                                    {value === "ALL"
                                        ? text.allTypes
                                        : value === "MISSING_PERSON"
                                            ? text.missingType
                                            : text.foundType}
                                </option>
                            ))}
                        </select>

                        {/* Status */}
                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                            className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                            {STATUSES.map((value) => (
                                <option key={value} value={value}>
                                    {statusLabels[value]}
                                </option>
                            ))}
                        </select>
                    </div>
                </section>

                {/* Error */}
                {error && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <AlertCircle size={21} />
                            <p className="text-sm">{error}</p>
                        </div>

                        <button
                            type="button"
                            onClick={fetchReports}
                            className="w-fit rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                        >
                            {text.retry}
                        </button>
                    </div>
                )}

                {/* Reports */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-bold text-slate-900 dark:text-white">
                                {text.all}
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {numberFormat(pagination.total)}{" "}
                                {isBn ? "টি রিপোর্ট পাওয়া গেছে" : "reports found"}
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                            {isBn ? "অ্যাডমিন ভিউ" : "Admin View"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center gap-3 p-16 text-slate-500">
                            <RefreshCw size={28} className="animate-spin text-emerald-600" />
                            <p className="text-sm">{text.loading}</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-16 text-center">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                <UserRoundSearch size={30} />
                            </div>

                            <h3 className="font-bold text-slate-800 dark:text-white">
                                {text.empty}
                            </h3>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                            >
                                {text.clear}
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reports.map((report) => (
                                <article
                                    key={report.id}
                                    className="p-5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                                >
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${report.caseType === "MISSING_PERSON"
                                                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                                                            : "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                                                        }`}
                                                >
                                                    {report.caseType === "MISSING_PERSON"
                                                        ? text.missingType
                                                        : text.foundType}
                                                </span>

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(report.status)}`}
                                                >
                                                    {statusLabels[report.status]}
                                                </span>
                                            </div>

                                            <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                                                {report.personName}
                                            </h3>

                                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                                                <span className="flex items-center gap-1.5">
                                                    <Users size={14} />
                                                    {text.age}:{" "}
                                                    {report.age !== null
                                                        ? `${numberFormat(report.age)}${report.ageIsApproximate ? "+" : ""}`
                                                        : text.unknown}
                                                </span>

                                                <span className="flex items-center gap-1.5">
                                                    <MapPin size={14} />
                                                    {report.location.district},{" "}
                                                    {report.location.upazila}
                                                </span>

                                                <span className="flex items-center gap-1.5">
                                                    <CalendarDays size={14} />
                                                    {text.submitted}:{" "}
                                                    {formatDate(report.createdAt)}
                                                </span>

                                                <span className="flex items-center gap-1.5">
                                                    <Clock size={14} />
                                                    {text.incident}:{" "}
                                                    {formatDate(report.incidentDate)}
                                                </span>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${report.privacyReviewed
                                                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                                                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                                                        }`}
                                                >
                                                    {text.privacy}:{" "}
                                                    {report.privacyReviewed
                                                        ? text.approved
                                                        : text.notApproved}
                                                </span>

                                                {!report.consentToPublish && (
                                                    <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
                                                        {isBn
                                                            ? "প্রকাশের সম্মতি নেই"
                                                            : "Publication consent missing"}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50 lg:min-w-52">
                                            <div>
                                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                    {text.reporter}
                                                </p>

                                                <p className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">
                                                    {report.reporter.name}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {report.reporter.relationship}
                                                </p>
                                            </div>

                                            {/* Details Button */}
                                            <Link
                                                href={`/${locale}/admin/missing-persons/${encodeURIComponent(report.id)}`}
                                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
                                            >
                                                <Eye size={17} />
                                                {text.details}
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {!loading && reports.length > 0 && (
                        <div className="flex flex-col gap-3 border-t border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {text.page}{" "}
                                {numberFormat(pagination.page)}{" "}
                                {text.of}{" "}
                                {numberFormat(
                                    Math.max(pagination.totalPages, 1)
                                )}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!pagination.hasPreviousPage}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                                >
                                    <ChevronLeft size={17} />
                                    {text.previous}
                                </button>

                                <button
                                    type="button"
                                    disabled={!pagination.hasNextPage}
                                    onClick={() => setPage((p) => p + 1)}
                                    className="flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                                >
                                    {text.next}
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
