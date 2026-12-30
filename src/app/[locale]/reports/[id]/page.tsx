import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import ReportStatusOverview from "@/components/reports/report-status-overview";
import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    Phone,
    MessageCircle,
    UserRound,
    PackageSearch,
    ShieldCheck,
    Image as ImageIcon,
    Gift,
    Banknote,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import ReportStatusManager from "@/components/report-status-manager";

type PageProps = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

function formatPhoneNumber(phone: string) {
    const digits = phone.replace(/\D/g, "");

    if (digits.startsWith("880")) {
        return digits;
    }

    if (digits.startsWith("0")) {
        return `88${digits}`;
    }

    return digits;
}

export default async function ReportDetailsPage({
    params,
}: PageProps) {
    const { id } = await params;

    const locale = await getLocale();
    const bn = locale === "bn";

    const report = await prisma.report.findUnique({
        where: {
            id,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,

                    profile: {
                        select: {
                            avatarUrl: true,
                            whatsappNumber: true,
                            whatsappEnabled: true,
                        },
                    },
                },
            },
        },
    });

    if (!report) {
        notFound();
    }

    // CHECK LOGIN SESSION
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    // CHECK REPORT OWNER
    const isOwner = session?.user.id === report.userId;

    const isLost = report.type === "LOST";

    const images = report.images.filter(Boolean);

    // REPORT CONTACT NUMBER
    const showPhone = Boolean(report.contactNumber);

    // WHATSAPP SETTINGS
    const showWhatsApp =
        report.user.profile?.whatsappEnabled === true &&
        Boolean(report.user.profile?.whatsappNumber);

    const whatsappNumber = showWhatsApp
        ? formatPhoneNumber(report.user.profile!.whatsappNumber!)
        : "";

    const formattedDate = new Intl.DateTimeFormat(
        bn ? "bn-BD" : "en-US",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
        },
    ).format(report.incidentDate);

    const createdDate = new Intl.DateTimeFormat(
        bn ? "bn-BD" : "en-US",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
        },
    ).format(report.createdAt);

    const location = [
        report.address,
        report.village,
        report.ward,
        report.union,
        report.upazila,
        report.district,
        report.division,
    ].filter(Boolean);

    const rewardAmount = report.rewardAmount
        ? new Intl.NumberFormat(
            bn ? "bn-BD" : "en-US",
        ).format(report.rewardAmount)
        : null;

    const rewardTypeLabel =
        report.rewardType === "CASH"
            ? bn ? "নগদ অর্থ পুরস্কার" : "Cash Reward"
            : report.rewardType === "GIFT"
                ? bn ? "উপহার পুরস্কার" : "Gift Reward"
                : report.rewardType === "OTHER"
                    ? bn ? "বিশেষ পুরস্কার" : "Other Reward"
                    : "";

    const labels = {
        back: bn ? "ফিরে যান" : "Go Back",
        lost: bn ? "হারানো হয়েছে" : "LOST ITEM",
        found: bn ? "পাওয়া গেছে" : "FOUND ITEM",
        incidentDate: bn ? "ঘটনার তারিখ" : "Incident Date",
        reportDate: bn ? "রিপোর্ট প্রকাশের তারিখ" : "Report Published",
        description: bn ? "বিস্তারিত বিবরণ" : "Description",
        location: bn ? "ঘটনার লোকেশন" : "Incident Location",
        reporter: bn ? "রিপোর্টকারী" : "Reported By",
        contact: bn ? "যোগাযোগ করুন" : "Contact Information",
        phone: bn ? "ফোন নম্বর" : "Phone Number",
        whatsapp: bn ? "WhatsApp" : "WhatsApp",
        call: bn ? "ফোন করুন" : "Call Now",
        message: bn ? "WhatsApp-এ যোগাযোগ করুন" : "Contact on WhatsApp",

        noPhone: bn
            ? "এই রিপোর্টে কোনো যোগাযোগের নম্বর দেওয়া হয়নি।"
            : "No contact number was provided for this report.",

        noWhatsapp: bn
            ? "রিপোর্টকারী WhatsApp যোগাযোগ চালু করেননি।"
            : "WhatsApp contact is not enabled.",

        noImage: bn ? "কোনো ছবি দেওয়া হয়নি" : "No image available",
        category: bn ? "ক্যাটাগরি" : "Category",
        active: bn ? "সক্রিয়" : "Active",
        resolved: bn ? "সমাধান হয়েছে" : "Resolved",
        closed: bn ? "বন্ধ" : "Closed",

        verifiedPrivacy: bn
            ? "যোগাযোগের নম্বরটি এই রিপোর্ট তৈরির সময় দেওয়া তথ্য থেকে দেখানো হচ্ছে।"
            : "The contact number is displayed from the information provided when this report was created.",

        reward: bn ? "পুরস্কারের বিবরণ" : "Reward Details",
        rewardTerms: bn ? "পুরস্কারের শর্তাবলি" : "Reward Terms",

        noRewardDetails: bn
            ? "পুরস্কারের বিস্তারিত তথ্য দেওয়া হয়নি।"
            : "No additional reward details provided.",

        rewardSafety: bn
            ? "পুরস্কার সম্পর্কে বিস্তারিত জানতে রিপোর্টকারীর সঙ্গে যোগাযোগ করুন। কোনো অগ্রিম টাকা বা ব্যক্তিগত ব্যাংকিং তথ্য শেয়ার করবেন না।"
            : "Contact the reporter for reward details. Never send advance payments or share personal banking information.",
    };

    const statusLabel =
        report.status === "ACTIVE"
            ? labels.active
            : report.status === "RESOLVED"
                ? labels.resolved
                : labels.closed;

    const backUrl = isLost
        ? `/${locale}/lost`
        : `/${locale}/found`;

    return (
        <main className="min-h-screen bg-background text-foreground">

            {/* HEADER */}

            <header className="border-b border-border bg-card">
                <div className="container-main flex h-16 items-center justify-between">

                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-2"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                            <PackageSearch size={21} />
                        </div>

                        <span className="font-extrabold text-[#123b2b] dark:text-foreground">
                            Lost & Found BD
                        </span>
                    </Link>

                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold transition hover:bg-accent"
                    >
                        <ArrowLeft size={15} />
                        {labels.back}
                    </Link>

                </div>
            </header>

            {/* REPORT DETAILS */}

            <section className="container-main py-8 sm:py-12">

                {/* TITLE */}

                <div className="mb-7">

                    <div className="flex flex-wrap items-center gap-2">

                        <span
                            className={`rounded-full px-3 py-1.5 text-xs font-bold text-white ${isLost ? "bg-orange-500" : "bg-green-600"
                                }`}
                        >
                            {isLost ? labels.lost : labels.found}
                        </span>

                        <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                            {statusLabel}
                        </span>

                        {report.hasReward && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                <Gift size={14} />
                                {labels.reward}
                            </span>
                        )}

                    </div>

                    <h1 className="mt-4 text-2xl font-black sm:text-4xl">
                        {report.title}
                    </h1>

                    <p className="mt-3 text-sm text-muted-foreground">
                        {report.category}
                    </p>

                </div>

                <div className="grid items-start gap-7 lg:grid-cols-[1.5fr_1fr]">

                    {/* LEFT CONTENT */}

                    <div className="space-y-6">
                        {/* CURRENT REPORT STATUS */}
                        <ReportStatusOverview
                            status={report.status}
                            bn={bn}
                        />

                        {/* IMAGES */}

                        <div className="overflow-hidden rounded-2xl border border-border bg-card">

                            {images.length > 0 ? (

                                <div className="grid gap-2 p-2 sm:grid-cols-2">

                                    {images.map((image, index) => (
                                        <div
                                            key={`${image}-${index}`}
                                            className={`overflow-hidden rounded-xl bg-muted ${index === 0 ? "sm:col-span-2" : ""
                                                }`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${report.title} - ${index + 1}`}
                                                className={`w-full object-cover ${index === 0
                                                    ? "max-h-[480px]"
                                                    : "h-52"
                                                    }`}
                                            />
                                        </div>
                                    ))}

                                </div>

                            ) : (

                                <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
                                    <ImageIcon size={45} />
                                    <p className="mt-3 text-sm">
                                        {labels.noImage}
                                    </p>
                                </div>

                            )}

                        </div>

                        {/* DESCRIPTION */}

                        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">

                            <h2 className="text-lg font-extrabold">
                                {labels.description}
                            </h2>

                            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
                                {report.description}
                            </p>

                        </div>

                        {/* REWARD DETAILS */}

                        {report.hasReward && (

                            <div className="overflow-hidden rounded-2xl border border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">

                                <div className="flex items-center gap-3 border-b border-amber-200 p-5 dark:border-amber-900 sm:p-6">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                                        {report.rewardType === "CASH" ? (
                                            <Banknote size={25} />
                                        ) : (
                                            <Gift size={25} />
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                                            {labels.reward}
                                        </p>

                                        <h2 className="mt-1 text-lg font-black text-amber-950 dark:text-amber-100">
                                            {rewardTypeLabel}
                                        </h2>
                                    </div>

                                </div>

                                <div className="space-y-4 p-5 sm:p-6">

                                    {report.rewardType === "CASH" && rewardAmount && (
                                        <div>
                                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                {bn ? "পুরস্কারের পরিমাণ" : "Reward Amount"}
                                            </p>

                                            <p className="mt-2 text-3xl font-black text-amber-950 dark:text-amber-100">
                                                ৳{rewardAmount}
                                            </p>
                                        </div>
                                    )}

                                    {report.rewardDescription && (
                                        <div>
                                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                {bn ? "পুরস্কারের বিবরণ" : "Reward Description"}
                                            </p>

                                            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-amber-950 dark:text-amber-100">
                                                {report.rewardDescription}
                                            </p>
                                        </div>
                                    )}

                                    {report.rewardTerms && (
                                        <div className="border-t border-amber-200 pt-4 dark:border-amber-900">
                                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                {labels.rewardTerms}
                                            </p>

                                            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-amber-950 dark:text-amber-100">
                                                {report.rewardTerms}
                                            </p>
                                        </div>
                                    )}

                                    {!report.rewardDescription &&
                                        !report.rewardTerms &&
                                        report.rewardType !== "CASH" && (
                                            <p className="text-sm text-amber-900 dark:text-amber-200">
                                                {labels.noRewardDetails}
                                            </p>
                                        )}

                                    <div className="flex items-start gap-2 border-t border-amber-200 pt-4 text-xs leading-6 text-amber-900 dark:border-amber-900 dark:text-amber-200">
                                        <ShieldCheck
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />
                                        {labels.rewardSafety}
                                    </div>

                                </div>

                            </div>

                        )}

                        {/* LOCATION */}

                        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">

                            <h2 className="flex items-center gap-2 text-lg font-extrabold">
                                <MapPin className="text-primary" size={21} />
                                {labels.location}
                            </h2>

                            <div className="mt-5 space-y-3">

                                {location.map((item, index) => (
                                    <p
                                        key={`${item}-${index}`}
                                        className="flex items-start gap-3 text-sm text-muted-foreground"
                                    >
                                        <MapPin
                                            size={16}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />
                                        {item}
                                    </p>
                                ))}

                            </div>

                        </div>

                    </div>

                    {/* RIGHT SIDEBAR */}

                    <aside className="space-y-6 lg:sticky lg:top-24">

                        {/* OWNER STATUS MANAGEMENT */}

                        {isOwner && (
                            <ReportStatusManager
                                reportId={report.id}
                                currentStatus={report.status}
                                bn={bn}
                            />
                        )}

                        {/* DATE AND STATUS */}

                        <div className="rounded-2xl border border-border bg-card p-5">

                            <h2 className="text-lg font-extrabold">
                                {bn ? "রিপোর্টের তথ্য" : "Report Information"}
                            </h2>

                            <div className="mt-5 space-y-4">

                                <div className="flex items-start gap-3">
                                    <CalendarDays
                                        size={19}
                                        className="mt-0.5 text-primary"
                                    />

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {labels.incidentDate}
                                        </p>

                                        <p className="mt-1 text-sm font-bold">
                                            {formattedDate}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CalendarDays
                                        size={19}
                                        className="mt-0.5 text-primary"
                                    />

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {labels.reportDate}
                                        </p>

                                        <p className="mt-1 text-sm font-bold">
                                            {createdDate}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <PackageSearch
                                        size={19}
                                        className="mt-0.5 text-primary"
                                    />

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {labels.category}
                                        </p>

                                        <p className="mt-1 text-sm font-bold">
                                            {report.category}
                                        </p>
                                    </div>
                                </div>

                            </div>

                        </div>

                        {/* REPORTER */}

                        <div className="rounded-2xl border border-border bg-card p-5">

                            <h2 className="text-lg font-extrabold">
                                {labels.reporter}
                            </h2>

                            <div className="mt-5 flex items-center gap-3">

                                {report.user.profile?.avatarUrl ||
                                    report.user.image ? (

                                    <img
                                        src={
                                            report.user.profile?.avatarUrl ||
                                            report.user.image!
                                        }
                                        alt={report.user.name}
                                        className="h-12 w-12 rounded-full object-cover"
                                    />

                                ) : (

                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <UserRound size={23} />
                                    </div>

                                )}

                                <div>
                                    <p className="font-bold">
                                        {report.user.name}
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Lost & Found BD
                                    </p>
                                </div>

                            </div>

                        </div>

                        {/* CONTACT INFORMATION */}

                        <div className="rounded-2xl border border-border bg-card p-5">

                            <h2 className="flex items-center gap-2 text-lg font-extrabold">
                                <MessageCircle
                                    size={20}
                                    className="text-primary"
                                />
                                {labels.contact}
                            </h2>

                            <div className="mt-5 space-y-4">

                                {/* REPORT CONTACT NUMBER */}

                                {showPhone ? (

                                    <div>
                                        <p className="mb-2 text-xs text-muted-foreground">
                                            {labels.phone}
                                        </p>

                                        <p className="font-bold">
                                            {report.contactNumber}
                                        </p>

                                        <a
                                            href={`tel:${report.contactNumber}`}
                                            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                                        >
                                            <Phone size={17} />
                                            {labels.call}
                                        </a>
                                    </div>

                                ) : (

                                    <p className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground">
                                        {labels.noPhone}
                                    </p>

                                )}

                                {/* WHATSAPP */}

                                {showWhatsApp ? (

                                    <a
                                        href={`https://wa.me/${whatsappNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#20bd5a]"
                                    >
                                        <MessageCircle size={18} />
                                        {labels.message}
                                    </a>

                                ) : (

                                    <p className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground">
                                        {labels.noWhatsapp}
                                    </p>

                                )}

                            </div>

                            <div className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-[11px] leading-5 text-muted-foreground">
                                <ShieldCheck
                                    size={17}
                                    className="mt-0.5 shrink-0 text-primary"
                                />

                                {labels.verifiedPrivacy}
                            </div>

                        </div>

                    </aside>

                </div>

            </section>

            {/* FOOTER */}

            <footer className="mt-12 bg-[#064b2e] py-7 text-center text-xs text-white/70">
                © 2026 Lost & Found BD.{" "}
                {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
            </footer>

        </main>
    );
}