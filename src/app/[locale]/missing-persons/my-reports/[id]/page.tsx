
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { headers } from "next/headers";

import {
    ArrowLeft,
    UserRound,
    MapPin,
    CalendarDays,
    ShieldCheck,
    LockKeyhole,
    FileText,
    CheckCircle2,
    Image as ImageIcon,
    Eye,
    Clock,
} from "lucide-react";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

export const dynamic = "force-dynamic";

type PageProps = {
    params: Promise<{ id: string }>;
};

type ReportResponse = {
    success: boolean;
    report: {
        id: string;
        caseType: string;
        status: string;
        person: {
            name: string;
            age: number | null;
            ageIsApproximate: boolean;
            gender: string | null;
            height: string | null;
            physicalDescription: string | null;
            distinguishingMarks: string | null;
            clothingDescription: string | null;
        };
        incident: {
            date: string;
            time: string | null;
            lastSeenArea: string | null;
            circumstances: string | null;
            additionalInformation: string | null;
        };
        location: {
            division: string | null;
            district: string | null;
            upazila: string | null;
            union: string | null;
            village: string | null;
        };
        reporter: {
            name: string;
            relationship: string | null;
            phone: string | null;
            email: string | null;
        };
        images: {
            id: string;
            visibility: string;
            createdAt: string;
        }[];
        consent: {
            consentToPublish: boolean;
            consentToImage: boolean;
            privacyReviewed: boolean;
        };
        policeReportNumber: string | null;
        adminNote: string | null;
        verifiedAt: string | null;
        createdAt: string;
        updatedAt: string;
    };
};

function formatDate(date: string | null, bn: boolean) {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return new Intl.DateTimeFormat(bn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(parsed);
}

function getStatus(status: string, bn: boolean) {
    const statuses: Record<string, { label: string; className: string }> = {
        PENDING: {
            label: bn ? "অনুমোদনের অপেক্ষায়" : "Pending Review",
            className:
                "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
        },
        UNDER_REVIEW: {
            label: bn ? "যাচাই চলছে" : "Under Review",
            className:
                "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
        },
        VERIFIED: {
            label: bn ? "যাচাইকৃত" : "Verified",
            className:
                "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
        },
        FOUND: {
            label: bn ? "ব্যক্তিকে পাওয়া গেছে" : "Person Found",
            className:
                "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
        },
        REJECTED: {
            label: bn ? "প্রত্যাখ্যাত" : "Rejected",
            className:
                "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
        },
        CLOSED: {
            label: bn ? "বন্ধ" : "Closed",
            className:
                "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        },
    };

    return statuses[status] || {
        label: status,
        className: "bg-muted text-muted-foreground",
    };
}

function getVisibilityLabel(visibility: string, bn: boolean) {
    const labels: Record<string, string> = {
        PUBLIC: bn ? "সর্বসাধারণের জন্য" : "Public",
        ADMIN_ONLY: bn ? "শুধু অ্যাডমিন" : "Admin Only",
        PRIVATE: bn ? "ব্যক্তিগত" : "Private",
    };

    return labels[visibility] || visibility;
}

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-xs font-semibold text-muted-foreground">
                {label}
            </p>

            <p className="mt-2 break-words whitespace-pre-wrap text-sm font-semibold">
                {value !== null && value !== undefined && value !== ""
                    ? value
                    : "—"}
            </p>
        </div>
    );
}

function Section({
    icon,
    title,
    children,
}: {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="mb-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {icon}
                </div>

                <h3 className="text-xl font-extrabold">{title}</h3>
            </div>

            {children}
        </section>
    );
}

export default async function MyMissingPersonReportDetailsPage({
    params,
}: PageProps) {
    const locale = await getLocale();
    const bn = locale === "bn";

    const { id } = await params;

    const t = {
        home: bn ? "হোম" : "Home",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        myReports: bn ? "আমার রিপোর্ট" : "My Reports",
        badge: bn ? "রিপোর্টের বিস্তারিত" : "Report Details",
        heading: bn ? "আপনার রিপোর্টের তথ্য" : "Your Report Details",
        subtitle: bn
            ? "আপনার জমা দেওয়া রিপোর্টের বিস্তারিত তথ্য ও বর্তমান অবস্থা এখানে দেখতে পারবেন।"
            : "View the details and current status of your submitted report.",
        back: bn ? "আমার রিপোর্টে ফিরে যান" : "Back to My Reports",
        reportInfo: bn ? "ঘটনার তথ্য" : "Incident Information",
        personInfo: bn ? "ব্যক্তির তথ্য" : "Person Information",
        locationInfo: bn ? "ঘটনার অবস্থান" : "Incident Location",
        reporterInfo: bn ? "রিপোর্ট জমাদানকারীর তথ্য" : "Reporter Information",
        age: bn ? "বয়স" : "Age",
        gender: bn ? "লিঙ্গ" : "Gender",
        height: bn ? "উচ্চতা" : "Height",
        physical: bn ? "শারীরিক বিবরণ" : "Physical Description",
        marks: bn ? "বিশেষ চিহ্ন" : "Distinguishing Marks",
        clothing: bn ? "ঘটনার সময় পোশাক" : "Clothing Description",
        division: bn ? "বিভাগ" : "Division",
        district: bn ? "জেলা" : "District",
        upazila: bn ? "উপজেলা" : "Upazila",
        union: bn ? "ইউনিয়ন" : "Union",
        village: bn ? "গ্রাম / এলাকা" : "Village / Area",
        incidentDate: bn ? "ঘটনার তারিখ" : "Incident Date",
        incidentTime: bn ? "ঘটনার সময়" : "Incident Time",
        lastSeenArea: bn ? "সর্বশেষ দেখা স্থান" : "Last Seen Area",
        circumstances: bn ? "ঘটনার বিবরণ" : "Circumstances",
        additional: bn ? "অতিরিক্ত তথ্য" : "Additional Information",
        submitted: bn ? "জমা দেওয়ার তারিখ" : "Submitted Date",
        updated: bn ? "সর্বশেষ আপডেট" : "Last Updated",
        status: bn ? "বর্তমান অবস্থা" : "Current Status",
        missingType: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        foundType: bn ? "পাওয়া ব্যক্তি" : "Found Person",
        approximate: bn ? "(আনুমানিক)" : "(Approximate)",
        unknown: bn ? "উল্লেখ নেই" : "Not specified",
        images: bn ? "ছবির গ্যালারি" : "Photo Gallery",
        imageCount: bn ? "জমা দেওয়া ছবির সংখ্যা" : "Submitted Images",
        imagePrivate: bn
            ? "আপনার জমা দেওয়া ছবিগুলো এখানে শুধু আপনি দেখতে পারবেন। সর্বসাধারণের জন্য ছবি প্রকাশের আগে প্রশাসনিক পর্যালোচনা ও প্রয়োজনীয় অনুমতি নিশ্চিত করা হয়।"
            : "Only you can view your submitted photos here. Administrative review and required consent are checked before any photo is made public.",
        noImages: bn ? "কোনো ছবি জমা দেওয়া হয়নি।" : "No images have been submitted.",
        image: bn ? "ছবি" : "Image",
        uploaded: bn ? "জমা দেওয়া হয়েছে" : "Uploaded",
        privacy: bn ? "গোপনীয়তা ও সম্মতি" : "Privacy & Consent",
        publishConsent: bn ? "প্রকাশের অনুমতি" : "Publication Consent",
        imageConsent: bn ? "ছবি ব্যবহারের অনুমতি" : "Image Consent",
        privacyReview: bn ? "প্রাইভেসি পর্যালোচনা" : "Privacy Review",
        yes: bn ? "হ্যাঁ" : "Yes",
        no: bn ? "না" : "No",
        completed: bn ? "সম্পন্ন" : "Completed",
        pending: bn ? "অপেক্ষমাণ" : "Pending",
        adminNote: bn ? "অ্যাডমিনের মন্তব্য" : "Admin Note",
        noAdminNote: bn
            ? "এখনো কোনো মন্তব্য দেওয়া হয়নি।"
            : "No admin note has been added yet.",
        policeNumber: bn ? "পুলিশ রিপোর্ট নম্বর" : "Police Report Number",
        reporterName: bn ? "নাম" : "Name",
        relationship: bn ? "সম্পর্ক" : "Relationship",
        phone: bn ? "ফোন নম্বর" : "Phone Number",
        email: bn ? "ইমেইল" : "Email",
        security: bn ? "আপনার তথ্য সুরক্ষিত" : "Your Information Is Protected",
        securityText: bn
            ? "এই পেজটি শুধু রিপোর্ট জমা দেওয়া অ্যাকাউন্ট থেকে দেখা যায়। অন্য ব্যবহারকারীরা আপনার ব্যক্তিগত রিপোর্টের তথ্য দেখতে পারবেন না।"
            : "This page is accessible only to the account that submitted this report. Other users cannot access your private report details.",
    };

    let report: ReportResponse["report"];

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
            `/api/missing-persons/my-reports/${encodeURIComponent(id)}`,
            `${protocol}://${host}`
        );

        const cookie = requestHeaders.get("cookie");

        const response = await fetch(apiUrl.toString(), {
            cache: "no-store",
            headers: cookie ? { Cookie: cookie } : undefined,
        });

        if (response.status === 401) {
            redirect(
                `/${locale}/login?callbackUrl=/${locale}/missing-persons/my-reports/${encodeURIComponent(id)}`
            );
        }

        if (response.status === 404) {
            notFound();
        }

        if (!response.ok) {
            throw new Error("Failed to load report details");
        }

        const data = (await response.json()) as ReportResponse;

        if (!data.success || !data.report) {
            notFound();
        }

        report = data.report;
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "digest" in error &&
            typeof error.digest === "string" &&
            (error.digest.startsWith("NEXT_REDIRECT") ||
                error.digest.startsWith("NEXT_HTTP_ERROR_FALLBACK"))
        ) {
            throw error;
        }

        console.error("Owner report details error:", error);

        throw new Error(
            bn
                ? "রিপোর্টের তথ্য লোড করা যায়নি।"
                : "Could not load report details."
        );
    }

    const statusInfo = getStatus(report.status, bn);

    const ageText =
        report.person.age !== null
            ? `${report.person.age}${bn ? " বছর" : " years"} ${report.person.ageIsApproximate ? t.approximate : ""}`
            : t.unknown;

    return (
        <main className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href={`/${locale}`} className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                            <UserRound size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight">
                                Lost & Found <span className="text-emerald-600">BD</span>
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
                            href={`/${locale}/missing-persons`}
                            className="text-sm font-medium text-muted-foreground hover:text-emerald-600"
                        >
                            {t.missing}
                        </Link>

                        <Link
                            href={`/${locale}/missing-persons/my-reports`}
                            className="text-sm font-bold text-emerald-600"
                        >
                            {t.myReports}
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <MobileMenu locale={locale} bn={bn} />
                    </div>
                </div>
            </header>

            <section className="relative overflow-hidden bg-emerald-950 text-white">
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
                <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <Link
                        href={`/${locale}/missing-persons/my-reports`}
                        className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
                    >
                        <ArrowLeft size={17} />
                        {t.back}
                    </Link>

                    <div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                        <FileText size={17} />
                        {t.badge}
                    </div>

                    <h2 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">
                        {t.heading}
                    </h2>

                    <p className="mt-5 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                        {t.subtitle}
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="mb-3 inline-flex rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                {report.caseType === "FOUND_PERSON"
                                    ? t.foundType
                                    : t.missingType}
                            </div>

                            <h3 className="text-2xl font-extrabold">
                                {report.person.name}
                            </h3>

                            <p className="mt-2 break-all text-xs text-muted-foreground">
                                #{report.id}
                            </p>
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-bold text-muted-foreground">
                                {t.status}
                            </p>

                            <span
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${statusInfo.className}`}
                            >
                                <CheckCircle2 size={17} />
                                {statusInfo.label}
                            </span>
                        </div>
                    </div>
                </div>

                <Section icon={<UserRound size={23} />} title={t.personInfo}>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem label={t.age} value={ageText} />
                        <InfoItem label={t.gender} value={report.person.gender} />
                        <InfoItem label={t.height} value={report.person.height} />
                        <InfoItem label={t.physical} value={report.person.physicalDescription} />
                        <InfoItem label={t.marks} value={report.person.distinguishingMarks} />
                        <InfoItem label={t.clothing} value={report.person.clothingDescription} />
                    </div>
                </Section>

                <Section icon={<MapPin size={23} />} title={t.locationInfo}>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem label={t.division} value={report.location.division} />
                        <InfoItem label={t.district} value={report.location.district} />
                        <InfoItem label={t.upazila} value={report.location.upazila} />
                        <InfoItem label={t.union} value={report.location.union} />
                        <InfoItem label={t.village} value={report.location.village} />
                    </div>
                </Section>

                <Section icon={<CalendarDays size={23} />} title={t.reportInfo}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <InfoItem
                            label={t.incidentDate}
                            value={formatDate(report.incident.date, bn)}
                        />

                        <InfoItem label={t.incidentTime} value={report.incident.time} />

                        <InfoItem
                            label={t.lastSeenArea}
                            value={report.incident.lastSeenArea}
                        />

                        <InfoItem
                            label={t.submitted}
                            value={formatDate(report.createdAt, bn)}
                        />

                        <InfoItem
                            label={t.updated}
                            value={formatDate(report.updatedAt, bn)}
                        />

                        <InfoItem
                            label={t.policeNumber}
                            value={report.policeReportNumber}
                        />
                    </div>

                    <div className="mt-4 grid gap-4">
                        <InfoItem
                            label={t.circumstances}
                            value={report.incident.circumstances}
                        />

                        <InfoItem
                            label={t.additional}
                            value={report.incident.additionalInformation}
                        />
                    </div>
                </Section>

                <Section icon={<UserRound size={23} />} title={t.reporterInfo}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <InfoItem label={t.reporterName} value={report.reporter.name} />
                        <InfoItem label={t.relationship} value={report.reporter.relationship} />
                        <InfoItem label={t.phone} value={report.reporter.phone} />
                        <InfoItem label={t.email} value={report.reporter.email} />
                    </div>
                </Section>

                {/* PHOTO GALLERY */}
                <Section icon={<ImageIcon size={23} />} title={t.images}>
                    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-bold">
                                {t.imageCount}: {report.images.length}
                            </p>

                            <p className="mt-2 max-w-2xl text-xs leading-6 text-muted-foreground">
                                {t.imagePrivate}
                            </p>
                        </div>

                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <LockKeyhole size={14} />
                            {bn ? "ব্যক্তিগত গ্যালারি" : "Private Gallery"}
                        </span>
                    </div>

                    {report.images.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border bg-background px-5 py-12 text-center">
                            <ImageIcon
                                size={36}
                                className="mx-auto text-muted-foreground"
                            />

                            <p className="mt-4 text-sm font-semibold text-muted-foreground">
                                {t.noImages}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {report.images.map((image, index) => (
                                <div
                                    key={image.id}
                                    className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                                        <img
                                            src={`/api/missing-persons/my-reports/${encodeURIComponent(report.id)}/images/${encodeURIComponent(image.id)}`}
                                            alt={`${t.image} ${index + 1}`}
                                            loading="lazy"
                                            referrerPolicy="no-referrer"
                                            className="h-full w-full object-cover"
                                        />

                                        <div className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                                            {t.image} {index + 1}
                                        </div>
                                    </div>

                                    <div className="p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                <Eye size={14} />
                                                {getVisibilityLabel(image.visibility, bn)}
                                            </span>

                                            <span className="text-[11px] text-muted-foreground">
                                                {formatDate(image.createdAt, bn)}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
                                            <Clock size={13} />
                                            {t.uploaded}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Section>

                <Section icon={<LockKeyhole size={23} />} title={t.privacy}>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem
                            label={t.publishConsent}
                            value={report.consent.consentToPublish ? t.yes : t.no}
                        />

                        <InfoItem
                            label={t.imageConsent}
                            value={report.consent.consentToImage ? t.yes : t.no}
                        />

                        <InfoItem
                            label={t.privacyReview}
                            value={report.consent.privacyReviewed ? t.completed : t.pending}
                        />
                    </div>
                </Section>

                <Section icon={<FileText size={23} />} title={t.adminNote}>
                    <div className="rounded-xl border border-border bg-background p-5">
                        <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                            {report.adminNote || t.noAdminNote}
                        </p>
                    </div>
                </Section>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <div className="flex items-start gap-4">
                        <ShieldCheck
                            size={28}
                            className="shrink-0 text-emerald-600"
                        />

                        <div>
                            <h3 className="font-extrabold text-emerald-900 dark:text-emerald-300">
                                {t.security}
                            </h3>

                            <p className="mt-2 text-sm leading-7 text-emerald-800 dark:text-emerald-200">
                                {t.securityText}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-10 text-center">
                    <Link
                        href={`/${locale}/missing-persons/my-reports`}
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                    >
                        <ArrowLeft size={18} />
                        {t.back}
                    </Link>
                </div>
            </section>

            <footer className="bg-emerald-950 text-white">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
                    <Link href={`/${locale}`} className="font-extrabold">
                        Lost & Found BD
                    </Link>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />

                        <span className="text-xs text-emerald-100/60">
                            © 2026 Lost & Found BD
                        </span>
                    </div>
                </div>
            </footer>
        </main>
    );
}
