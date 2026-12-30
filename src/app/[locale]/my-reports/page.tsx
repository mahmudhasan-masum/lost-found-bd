import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    MapPin,
    PackageSearch,
    Plus,
    Search,
    Gift,
    Banknote,
    Image as ImageIcon,
    FileText,
    Pencil,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReportDeleteButton from "@/components/profile/report-delete-button";
import ReportStatusButton from "@/components/profile/report-status-button";

export const dynamic = "force-dynamic";

const statusStyles = {
    ACTIVE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    RESOLVED: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    CLOSED: "bg-gray-100 text-gray-700 dark:bg-gray-500/10 dark:text-gray-400",
};

export default async function MyReportsPage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect(`/${locale}/login`);
    }

    const reports = await prisma.report.findMany({
        where: {
            userId: session.user.id,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const lostCount = reports.filter(
        (report) => report.type === "LOST"
    ).length;

    const foundCount = reports.filter(
        (report) => report.type === "FOUND"
    ).length;

    const activeCount = reports.filter(
        (report) => report.status === "ACTIVE"
    ).length;

    const statusLabels = {
        ACTIVE: bn ? "সক্রিয়" : "Active",
        RESOLVED: bn ? "সমাধান হয়েছে" : "Resolved",
        CLOSED: bn ? "বন্ধ" : "Closed",
    };

    return (
        <main className="min-h-screen bg-[#f7faf8] text-gray-900 dark:bg-[#0b1712] dark:text-gray-100">

            {/* Header */}
            <header className="border-b border-gray-200 bg-white dark:border-white/10 dark:bg-[#101f18]">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-2 text-xl font-black tracking-tight text-emerald-700 dark:text-emerald-400"
                    >
                        <PackageSearch size={27} />
                        Lost & Found BD
                    </Link>

                    <Link
                        href={`/${locale}/profile`}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold transition hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
                    >
                        {bn ? "আমার প্রোফাইল" : "My Profile"}
                    </Link>

                </div>
            </header>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                {/* Back */}
                <Link
                    href={`/${locale}`}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400"
                >
                    <ArrowLeft size={17} />
                    {bn ? "হোমে ফিরে যান" : "Back to Home"}
                </Link>

                {/* Page Heading */}
                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <FileText size={14} />
                            {bn ? "আমার রিপোর্ট" : "MY REPORTS"}
                        </div>

                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                            {bn ? "আমার সব রিপোর্ট" : "My Reports"}
                        </h1>

                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            {bn
                                ? "আপনার তৈরি করা Lost ও Found রিপোর্টগুলো এখানে দেখতে পারবেন।"
                                : "Manage and track all your Lost and Found reports here."}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href={`/${locale}/lost/create`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
                        >
                            <Plus size={17} />
                            {bn ? "Lost রিপোর্ট" : "Lost Report"}
                        </Link>

                        <Link
                            href={`/${locale}/found/create`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-500/20 dark:bg-[#14251c] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                        >
                            <Plus size={17} />
                            {bn ? "Found রিপোর্ট" : "Found Report"}
                        </Link>
                    </div>

                </div>

                {/* Statistics */}
                <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

                    <StatCard
                        title={bn ? "মোট রিপোর্ট" : "Total Reports"}
                        value={reports.length}
                        icon={<FileText size={22} />}
                    />

                    <StatCard
                        title={bn ? "Lost রিপোর্ট" : "Lost Reports"}
                        value={lostCount}
                        icon={<Search size={22} />}
                    />

                    <StatCard
                        title={bn ? "Found রিপোর্ট" : "Found Reports"}
                        value={foundCount}
                        icon={<PackageSearch size={22} />}
                    />

                    <StatCard
                        title={bn ? "সক্রিয় রিপোর্ট" : "Active Reports"}
                        value={activeCount}
                        icon={<CalendarDays size={22} />}
                    />

                </div>

                {/* Report List Heading */}
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-extrabold">
                        {bn ? "আপনার রিপোর্টসমূহ" : "Your Reports"}
                    </h2>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600 dark:bg-white/10 dark:text-gray-300">
                        {reports.length} {bn ? "টি রিপোর্ট" : "Reports"}
                    </span>
                </div>

                {/* Empty State */}
                {reports.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-white/10 dark:bg-[#101f18]">

                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <PackageSearch size={38} />
                        </div>

                        <h3 className="text-xl font-extrabold">
                            {bn
                                ? "এখনো কোনো রিপোর্ট তৈরি করেননি"
                                : "No Reports Yet"}
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
                            {bn
                                ? "কোনো কিছু হারিয়ে গেলে Lost রিপোর্ট অথবা কিছু খুঁজে পেলে Found রিপোর্ট তৈরি করুন।"
                                : "Create a Lost report if you lost something or a Found report if you found something."}
                        </p>

                        <div className="mt-7 flex flex-wrap justify-center gap-3">

                            <Link
                                href={`/${locale}/lost/create`}
                                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                            >
                                {bn ? "Lost রিপোর্ট তৈরি করুন" : "Create Lost Report"}
                            </Link>

                            <Link
                                href={`/${locale}/found/create`}
                                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold transition hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
                            >
                                {bn ? "Found রিপোর্ট তৈরি করুন" : "Create Found Report"}
                            </Link>

                        </div>
                    </div>
                ) : (

                    /* Report Cards */
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                        {reports.map((report) => {
                            const location = [
                                report.upazila,
                                report.district,
                            ]
                                .filter(Boolean)
                                .join(", ");

                            const firstImage = report.images?.[0];

                            return (
                                <div
                                    key={report.id}
                                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5 dark:border-white/10 dark:bg-[#101f18] dark:hover:border-emerald-500/30"
                                >

                                    {/* Clickable Report Details */}
                                    <Link
                                        href={`/${locale}/reports/${report.id}`}
                                        className="block"
                                    >

                                        {/* Image */}
                                        <div className="relative h-52 overflow-hidden bg-gray-100 dark:bg-white/5">

                                            {firstImage ? (
                                                <img
                                                    src={firstImage}
                                                    alt={report.title}
                                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-gray-400">
                                                    <ImageIcon size={42} />
                                                </div>
                                            )}

                                            <div className="absolute left-3 top-3">
                                                <span
                                                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${report.type === "LOST"
                                                            ? "bg-red-100 text-red-700"
                                                            : "bg-emerald-100 text-emerald-700"
                                                        }`}
                                                >
                                                    {report.type === "LOST"
                                                        ? bn ? "হারিয়েছে" : "LOST"
                                                        : bn ? "পাওয়া গেছে" : "FOUND"}
                                                </span>
                                            </div>

                                            <div className="absolute right-3 top-3">
                                                <span
                                                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${statusStyles[report.status]}`}
                                                >
                                                    {statusLabels[report.status]}
                                                </span>
                                            </div>

                                        </div>

                                        {/* Content */}
                                        <div className="p-5">

                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                                    {report.category}
                                                </span>

                                                <span className="text-xs text-gray-400">
                                                    #{report.id.slice(0, 8)}
                                                </span>
                                            </div>

                                            <h3 className="line-clamp-1 text-lg font-extrabold transition group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                                                {report.title}
                                            </h3>

                                            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500 dark:text-gray-400">
                                                {report.description}
                                            </p>

                                            {/* Location */}
                                            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                                <MapPin
                                                    size={15}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                                <span className="line-clamp-1">
                                                    {location || (bn ? "লোকেশন দেওয়া হয়নি" : "No location")}
                                                </span>
                                            </div>

                                            {/* Date */}
                                            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                                {new Intl.DateTimeFormat(
                                                    bn ? "bn-BD" : "en-US",
                                                    {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    }
                                                ).format(report.createdAt)}
                                            </div>

                                            {/* Reward */}
                                            {report.hasReward && (
                                                <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">

                                                    {report.rewardType === "CASH" ? (
                                                        <>
                                                            <Banknote size={17} />
                                                            {bn ? "পুরস্কার:" : "Reward:"} ৳
                                                            {report.rewardAmount?.toLocaleString("en-US")}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Gift size={17} />
                                                            {report.rewardType === "GIFT"
                                                                ? bn ? "উপহার পুরস্কার" : "Gift Reward"
                                                                : bn ? "অন্যান্য পুরস্কার" : "Other Reward"}
                                                        </>
                                                    )}

                                                </div>
                                            )}

                                            {/* View Details */}
                                            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-white/10">

                                                <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                                                    {bn ? "বিস্তারিত দেখুন" : "View Details"}
                                                </span>

                                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-400">
                                                    <ArrowRight size={17} />
                                                </span>

                                            </div>

                                        </div>

                                    </Link>

                                    {/* Status Management */}
                                    <div className="border-t border-gray-100 px-5 py-4 dark:border-white/10">
                                        <ReportStatusButton
                                            reportId={report.id}
                                            status={report.status}
                                            bn={bn}
                                        />
                                    </div>

                                    {/* Edit & Delete Buttons */}
                                    <div className="flex items-center gap-3 border-t border-gray-100 px-5 py-4 dark:border-white/10">

                                        <Link
                                            href={`/${locale}/my-reports/${report.id}/edit`}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                                        >
                                            <Pencil size={16} />
                                            {bn ? "Edit" : "Edit"}
                                        </Link>

                                        <div className="flex-1">
                                            <ReportDeleteButton
                                                reportId={report.id}
                                                bn={bn}
                                            />
                                        </div>

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* Footer */}
            <footer className="mt-16 border-t border-gray-200 bg-white dark:border-white/10 dark:bg-[#101f18]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-sm text-gray-500 sm:flex-row sm:px-6 lg:px-8">
                    <p>
                        © {new Date().getFullYear()} Lost & Found BD.
                        {" "}
                        {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                    </p>

                    <Link
                        href={`/${locale}`}
                        className="font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                    >
                        {bn ? "হোম পেজ" : "Home Page"}
                    </Link>
                </div>
            </footer>

        </main>
    );
}

/* Statistics Card */
function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#101f18]">

            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                {icon}
            </div>

            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {title}
            </p>

            <h3 className="mt-1 text-3xl font-black">
                {value}
            </h3>

        </div>
    );
}