import Link from "next/link";
import {
    LayoutDashboard,
    Users,
    FileSearch,
    UserRoundSearch,
    Clock,
    CheckCircle2,
    ArrowRight,
    ShieldCheck,
    PackageSearch,
    UserCheck,
    CalendarDays,
    MapPin,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

function formatDate(date: Date, isBn: boolean) {
    return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

export default async function AdminDashboardPage() {
    const locale = await getLocale();
    const isBn = locale === "bn";

    const [
        totalUsers,
        totalReports,
        lostReports,
        foundReports,
        activeReports,
        totalMissingCases,
        missingPersonCases,
        foundPersonCases,
        pendingMissingCases,
        verifiedMissingCases,
        recentReports,
        recentMissingCases,
    ] = await Promise.all([
        prisma.user.count(),

        prisma.report.count(),

        prisma.report.count({
            where: { type: "LOST" },
        }),

        prisma.report.count({
            where: { type: "FOUND" },
        }),

        prisma.report.count({
            where: { status: "ACTIVE" },
        }),

        prisma.missingPersonCase.count(),

        prisma.missingPersonCase.count({
            where: { caseType: "MISSING_PERSON" },
        }),

        prisma.missingPersonCase.count({
            where: { caseType: "FOUND_PERSON" },
        }),

        prisma.missingPersonCase.count({
            where: { status: "PENDING" },
        }),

        prisma.missingPersonCase.count({
            where: { status: "VERIFIED" },
        }),

        prisma.report.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                type: true,
                title: true,
                category: true,
                district: true,
                status: true,
                createdAt: true,
            },
        }),

        prisma.missingPersonCase.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                caseType: true,
                personName: true,
                publicName: true,
                nickname: true,
                district: true,
                status: true,
                createdAt: true,
            },
        }),
    ]);

    const stats = [
        {
            title: isBn ? "মোট ব্যবহারকারী" : "Total Users",
            value: totalUsers,
            icon: Users,
            color: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
        },
        {
            title: isBn ? "মোট রিপোর্ট" : "Total Reports",
            value: totalReports,
            icon: FileSearch,
            color: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
        },
        {
            title: isBn ? "হারানো জিনিস" : "Lost Reports",
            value: lostReports,
            icon: PackageSearch,
            color: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
        },
        {
            title: isBn ? "পাওয়া জিনিস" : "Found Reports",
            value: foundReports,
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
        },
        {
            title: isBn ? "সক্রিয় রিপোর্ট" : "Active Reports",
            value: activeReports,
            icon: Clock,
            color: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
        },
        {
            title: isBn ? "মোট মিসিং পারসন কেস" : "Total Missing Person Cases",
            value: totalMissingCases,
            icon: UserRoundSearch,
            color: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
        },
        {
            title: isBn ? "মিসিং পারসন" : "Missing Person",
            value: missingPersonCases,
            icon: UserRoundSearch,
            color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400",
        },
        {
            title: isBn ? "পাওয়া ব্যক্তি" : "Found Person",
            value: foundPersonCases,
            icon: UserCheck,
            color: "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400",
        },
    ];

    const quickLinks = [
        {
            title: isBn ? "মিসিং পারসন রিপোর্ট" : "Missing Person Reports",
            description: isBn
                ? "মিসিং ও ফাউন্ড পারসন রিপোর্ট পরিচালনা করুন।"
                : "Manage missing and found person reports.",
            href: `/${locale}/admin/missing-persons`,
            icon: UserRoundSearch,
        },
        {
            title: isBn ? "লস্ট অ্যান্ড ফাউন্ড রিপোর্ট" : "Lost & Found Reports",
            description: isBn
                ? "হারানো ও পাওয়া জিনিসের রিপোর্ট পরিচালনা করুন।"
                : "Manage lost and found item reports.",
            href: `/${locale}/admin/reports`,
            icon: FileSearch,
        },
        {
            title: isBn ? "ব্যবহারকারী পরিচালনা" : "Manage Users",
            description: isBn
                ? "ওয়েবসাইটের ব্যবহারকারীদের পরিচালনা করুন।"
                : "Manage website users.",
            href: `/${locale}/admin/users`,
            icon: Users,
        },
    ];

    const numberFormat = (value: number) =>
        value.toLocaleString(isBn ? "bn-BD" : "en-US");

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-8">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                            <LayoutDashboard size={17} />
                            {isBn ? "অ্যাডমিন প্যানেল" : "Admin Panel"}
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
                        </h1>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            {isBn
                                ? "Lost & Found BD ওয়েবসাইটের সার্বিক অবস্থা দেখুন।"
                                : "Monitor your Lost & Found BD platform."}
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm dark:border-emerald-900 dark:bg-slate-900 dark:text-emerald-400">
                        <ShieldCheck size={19} />
                        {isBn ? "অ্যাডমিন অ্যাক্সেস" : "Admin Access"}
                    </div>
                </div>

                {/* Statistics */}
                <section>
                    <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
                        {isBn ? "ওয়েবসাইটের পরিসংখ্যান" : "Website Statistics"}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                            <Icon size={23} />
                                        </div>

                                        <span className="text-3xl font-bold text-slate-900 dark:text-white">
                                            {numberFormat(stat.value)}
                                        </span>
                                    </div>

                                    <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">
                                        {stat.title}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Pending and Verified */}
                <section className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/20">
                        <div className="flex items-center gap-3">
                            <Clock className="text-amber-600 dark:text-amber-400" size={24} />
                            <div>
                                <p className="text-sm text-amber-700 dark:text-amber-400">
                                    {isBn ? "অপেক্ষমাণ কেস" : "Pending Cases"}
                                </p>
                                <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-300">
                                    {numberFormat(pendingMissingCases)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="text-emerald-600 dark:text-emerald-400" size={24} />
                            <div>
                                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                                    {isBn ? "ভেরিফাইড কেস" : "Verified Cases"}
                                </p>
                                <h3 className="text-2xl font-bold text-emerald-900 dark:text-emerald-300">
                                    {numberFormat(verifiedMissingCases)}
                                </h3>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Recent Reports */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
                        <div>
                            <h2 className="font-bold text-slate-900 dark:text-white">
                                {isBn ? "সাম্প্রতিক লস্ট ও ফাউন্ড রিপোর্ট" : "Recent Lost & Found Reports"}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {isBn ? "সর্বশেষ ৫টি রিপোর্ট" : "Latest 5 reports"}
                            </p>
                        </div>

                        <Link
                            href={`/${locale}/admin/reports`}
                            className="flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                        >
                            {isBn ? "সব দেখুন" : "View All"}
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    {recentReports.length === 0 ? (
                        <p className="p-8 text-center text-sm text-slate-500">
                            {isBn ? "এখনো কোনো রিপোর্ট নেই।" : "No reports yet."}
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {recentReports.map((report) => (
                                <div key={report.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${report.type === "LOST"
                                                    ? "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                                                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                                }`}>
                                                {report.type === "LOST"
                                                    ? (isBn ? "হারানো" : "LOST")
                                                    : (isBn ? "পাওয়া" : "FOUND")}
                                            </span>

                                            <span className="text-xs text-slate-400">
                                                {report.category}
                                            </span>
                                        </div>

                                        <h3 className="mt-2 truncate font-semibold text-slate-900 dark:text-white">
                                            {report.title}
                                        </h3>

                                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <MapPin size={13} />
                                                {report.district}
                                            </span>

                                            <span className="flex items-center gap-1">
                                                <CalendarDays size={13} />
                                                {formatDate(report.createdAt, isBn)}
                                            </span>
                                        </div>
                                    </div>

                                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${report.status === "ACTIVE"
                                            ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                                            : report.status === "RESOLVED"
                                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                        }`}>
                                        {report.status === "ACTIVE"
                                            ? (isBn ? "সক্রিয়" : "Active")
                                            : report.status === "RESOLVED"
                                                ? (isBn ? "সমাধান হয়েছে" : "Resolved")
                                                : (isBn ? "বন্ধ" : "Closed")}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Recent Missing Person Cases */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
                        <div>
                            <h2 className="font-bold text-slate-900 dark:text-white">
                                {isBn ? "সাম্প্রতিক মিসিং পারসন কেস" : "Recent Missing Person Cases"}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {isBn ? "সর্বশেষ ৫টি কেস" : "Latest 5 cases"}
                            </p>
                        </div>

                        <Link
                            href={`/${locale}/admin/missing-persons`}
                            className="flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                        >
                            {isBn ? "সব দেখুন" : "View All"}
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    {recentMissingCases.length === 0 ? (
                        <p className="p-8 text-center text-sm text-slate-500">
                            {isBn ? "এখনো কোনো কেস নেই।" : "No cases yet."}
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {recentMissingCases.map((item) => {
                                const displayName =
                                    item.publicName ||
                                    item.nickname ||
                                    item.personName ||
                                    (isBn ? "নাম দেওয়া হয়নি" : "Name not provided");

                                return (
                                    <div key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.caseType === "MISSING_PERSON"
                                                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                                        : "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300"
                                                    }`}>
                                                    {item.caseType === "MISSING_PERSON"
                                                        ? (isBn ? "নিখোঁজ ব্যক্তি" : "Missing Person")
                                                        : (isBn ? "পাওয়া ব্যক্তি" : "Found Person")}
                                                </span>
                                            </div>

                                            <h3 className="mt-2 truncate font-semibold text-slate-900 dark:text-white">
                                                {displayName}
                                            </h3>

                                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                                <span className="flex items-center gap-1">
                                                    <MapPin size={13} />
                                                    {item.district}
                                                </span>

                                                <span className="flex items-center gap-1">
                                                    <CalendarDays size={13} />
                                                    {formatDate(item.createdAt, isBn)}
                                                </span>
                                            </div>
                                        </div>

                                        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${item.status === "PENDING"
                                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                                                : item.status === "VERIFIED"
                                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                                    : item.status === "REJECTED"
                                                        ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                            }`}>
                                            {item.status === "PENDING"
                                                ? (isBn ? "অপেক্ষমাণ" : "Pending")
                                                : item.status === "VERIFIED"
                                                    ? (isBn ? "ভেরিফাইড" : "Verified")
                                                    : item.status === "REJECTED"
                                                        ? (isBn ? "বাতিল" : "Rejected")
                                                        : item.status === "UNDER_REVIEW"
                                                            ? (isBn ? "পর্যালোচনায়" : "Under Review")
                                                            : item.status === "FOUND"
                                                                ? (isBn ? "পাওয়া গেছে" : "Found")
                                                                : (isBn ? "বন্ধ" : "Closed")}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Quick Management */}
                <section>
                    <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
                        {isBn ? "দ্রুত পরিচালনা" : "Quick Management"}
                    </h2>

                    <div className="grid gap-4 lg:grid-cols-3">
                        {quickLinks.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                                            <Icon size={23} />
                                        </div>

                                        <ArrowRight
                                            size={20}
                                            className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                                        />
                                    </div>

                                    <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                        {item.description}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Security Notice */}
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <div className="flex gap-3">
                        <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" size={22} />

                        <div>
                            <h3 className="font-bold text-emerald-900 dark:text-emerald-300">
                                {isBn ? "নিরাপত্তা নোটিশ" : "Security Notice"}
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-emerald-800 dark:text-emerald-400">
                                {isBn
                                    ? "এই Dashboard শুধুমাত্র অনুমোদিত Admin ব্যবহার করতে পারবেন। ব্যবহারকারীর ব্যক্তিগত তথ্য গোপন রাখুন এবং প্রতিটি রিপোর্ট যাচাই করে অনুমোদন দিন।"
                                    : "This dashboard is restricted to authorized administrators. Protect users' personal information and review reports before approval."}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </main>
    );
}