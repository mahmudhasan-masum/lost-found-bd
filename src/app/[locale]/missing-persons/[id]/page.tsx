import Link from "next/link";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    LockKeyhole,
    UserRound,
    UserRoundSearch,
    AlertTriangle,
    Image as ImageIcon,
} from "lucide-react";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";
import ContactRequestForm from "@/components/missing-persons/contact-request-form";

type PageProps = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

type MissingPersonDetails = {
    id: string;
    caseType: "MISSING_PERSON" | "FOUND_PERSON";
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
    incidentDate: string | null;
    location: {
        division: string | null;
        district: string | null;
    };
    images: {
        id: string;
        url: string;
    }[];
    createdAt: string;
    updatedAt: string;
};

type ApiResponse = {
    success: boolean;
    report: MissingPersonDetails;
};

type InfoItemProps = {
    label: string;
    value: string | null;
    fallback: string;
};

function InfoItem({ label, value, fallback }: InfoItemProps) {
    return (
        <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-semibold text-muted-foreground">
                {label}
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-7">
                {value || fallback}
            </p>
        </div>
    );
}

function formatDate(date: string | null, bn: boolean) {
    if (!date) return bn ? "তথ্য দেওয়া হয়নি" : "Not specified";

    return new Intl.DateTimeFormat(bn ? "bn-BD" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(date));
}

export default async function MissingPersonDetailsPage({
    params,
}: PageProps) {
    const { id, locale } = await params;
    const currentLocale = await getLocale();
    const bn = currentLocale === "bn";

    if (!id || id.length > 100) {
        notFound();
    }

    let report: MissingPersonDetails;

    try {
        const requestHeaders = await headers();

        const host =
            requestHeaders.get("x-forwarded-host") ||
            requestHeaders.get("host");

        const protocol =
            requestHeaders.get("x-forwarded-proto") ||
            (process.env.NODE_ENV === "development" ? "http" : "https");

        if (!host) throw new Error("Request host not found");

        const apiUrl = new URL(
            `/api/missing-persons/${encodeURIComponent(id)}`,
            `${protocol}://${host}`
        );

        const response = await fetch(apiUrl.toString(), {
            cache: "no-store",
        });

        if (response.status === 404) {
            notFound();
        }

        if (!response.ok) {
            throw new Error("Failed to load report");
        }

        const data = (await response.json()) as ApiResponse;

        if (!data.success || !data.report) {
            notFound();
        }

        report = data.report;
    } catch (error) {
        console.error("Missing person details page error:", error);
        notFound();
    }

    const images = Array.isArray(report.images) ? report.images : [];

    const t = {
        home: bn ? "হোম" : "Home",
        back: bn ? "সব রিপোর্টে ফিরে যান" : "Back to All Reports",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        found: bn ? "ব্যক্তিকে পাওয়া গেছে" : "Person Found",
        details: bn ? "ব্যক্তির বিস্তারিত তথ্য" : "Person Details",
        gallery: bn ? "ব্যক্তির ছবি" : "Person Photos",
        galleryText: bn
            ? "এই রিপোর্টের অনুমোদিত ছবিগুলো নিচে দেওয়া হয়েছে।"
            : "Approved photos associated with this report are shown below.",
        incident: bn ? "ঘটনার তথ্য" : "Incident Information",
        age: bn ? "বয়স" : "Age",
        gender: bn ? "লিঙ্গ" : "Gender",
        height: bn ? "উচ্চতা" : "Height",
        physical: bn ? "শারীরিক বর্ণনা" : "Physical Description",
        marks: bn ? "বিশেষ চিহ্ন" : "Distinguishing Marks",
        clothing: bn ? "পোশাকের বিবরণ" : "Clothing Description",
        date: bn ? "ঘটনার তারিখ" : "Incident Date",
        district: bn ? "জেলা" : "District",
        division: bn ? "বিভাগ" : "Division",
        published: bn ? "রিপোর্ট প্রকাশের তারিখ" : "Report Published",
        privacy: bn ? "গোপনীয়তা সুরক্ষিত" : "Privacy Protected",
        privacyText: bn
            ? "রিপোর্টদাতার ব্যক্তিগত ফোন নম্বর, ইমেইল এবং সুনির্দিষ্ট ঠিকানা প্রকাশ করা হয় না।"
            : "The reporter's private phone number, email, and exact address are not publicly displayed.",
        safety: bn ? "নিরাপত্তা নির্দেশনা" : "Safety Notice",
        safetyText: bn
            ? "কোনো তথ্য পেলে নিজে ঝুঁকি নেবেন না। আইনশৃঙ্খলা রক্ষাকারী বাহিনীকে জানান এবং যাচাই ছাড়া কোনো ব্যক্তিগত তথ্য প্রকাশ করবেন না।"
            : "If you have information, do not put yourself at risk. Contact law enforcement and never publish private information without verification.",
        notProvided: bn ? "তথ্য দেওয়া হয়নি" : "Not provided",
        approximate: bn ? "(আনুমানিক)" : "(Approximate)",
        genderMale: bn ? "পুরুষ" : "Male",
        genderFemale: bn ? "নারী" : "Female",
        genderOther: bn ? "অন্যান্য" : "Other",
    };

    function getGender(value: string | null) {
        if (!value) return t.notProvided;

        const normalized = value.toLowerCase();

        if (normalized === "male") return t.genderMale;
        if (normalized === "female") return t.genderFemale;
        if (normalized === "other") return t.genderOther;

        return value;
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
                            className="text-sm font-bold text-emerald-600"
                        >
                            {t.missing}
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <MobileMenu locale={locale} bn={bn} />
                    </div>
                </div>
            </header>

            {/* Page Content */}
            <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <Link
                    href={`/${locale}/missing-persons`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
                >
                    <ArrowLeft size={18} />
                    {t.back}
                </Link>

                {/* Profile Header */}
                <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                    <div className="bg-emerald-950 px-6 py-10 text-white sm:px-10">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-emerald-100">
                                <UserRound size={48} />
                            </div>

                            <div>
                                <span className="inline-flex rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200">
                                    {report.caseType === "FOUND_PERSON"
                                        ? t.found
                                        : t.missing}
                                </span>

                                <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
                                    {report.person.name}
                                </h2>

                                <p className="mt-2 text-sm text-emerald-100/80">
                                    {t.age}:{" "}
                                    {report.person.age !== null
                                        ? `${report.person.age}${bn ? " বছর" : " years"}`
                                        : t.notProvided}

                                    {report.person.ageIsApproximate && (
                                        <span className="ml-1">
                                            {t.approximate}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr]">
                        {/* Details */}
                        <div>
                            {/* Public Photo Gallery */}
                            {images.length > 0 && (
                                <section className="mb-10">
                                    <h3 className="flex items-center gap-2 text-xl font-bold">
                                        <ImageIcon
                                            className="text-emerald-600"
                                            size={22}
                                        />
                                        {t.gallery}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        {t.galleryText}
                                    </p>

                                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                        {images.map((image, index) => (
                                            <a
                                                key={image.id}
                                                href={image.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                referrerPolicy="no-referrer"
                                                className="group relative block aspect-square overflow-hidden rounded-2xl border border-border bg-muted shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                            >
                                                <img
                                                    src={image.url}
                                                    alt={
                                                        bn
                                                            ? `${report.person.name} এর ছবি ${index + 1}`
                                                            : `Photo ${index + 1} of ${report.person.name}`
                                                    }
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                />

                                                <span className="absolute bottom-2 right-2 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                                                    {index + 1}
                                                </span>
                                            </a>
                                        ))}
                                    </div>
                                </section>
                            )}

                            <h3 className="flex items-center gap-2 text-xl font-bold">
                                <UserRoundSearch
                                    className="text-emerald-600"
                                    size={22}
                                />
                                {t.details}
                            </h3>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <InfoItem
                                    label={t.gender}
                                    value={getGender(report.person.gender)}
                                    fallback={t.notProvided}
                                />

                                <InfoItem
                                    label={t.height}
                                    value={report.person.height}
                                    fallback={t.notProvided}
                                />

                                <InfoItem
                                    label={t.physical}
                                    value={report.person.physicalDescription}
                                    fallback={t.notProvided}
                                />

                                <InfoItem
                                    label={t.marks}
                                    value={report.person.distinguishingMarks}
                                    fallback={t.notProvided}
                                />

                                <div className="sm:col-span-2">
                                    <InfoItem
                                        label={t.clothing}
                                        value={report.person.clothingDescription}
                                        fallback={t.notProvided}
                                    />
                                </div>
                            </div>

                            <h3 className="mt-10 flex items-center gap-2 text-xl font-bold">
                                <MapPin
                                    className="text-emerald-600"
                                    size={22}
                                />
                                {t.incident}
                            </h3>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <InfoItem
                                    label={t.date}
                                    value={formatDate(report.incidentDate, bn)}
                                    fallback={t.notProvided}
                                />

                                <InfoItem
                                    label={t.district}
                                    value={report.location.district}
                                    fallback={t.notProvided}
                                />

                                <div className="sm:col-span-2">
                                    <InfoItem
                                        label={t.division}
                                        value={report.location.division}
                                        fallback={t.notProvided}
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                                <CalendarDays
                                    size={16}
                                    className="text-emerald-600"
                                />
                                {t.published}: {formatDate(report.createdAt, bn)}
                            </div>
                        </div>

                        {/* Privacy and Contact */}
                        <aside className="space-y-6">
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                                    <LockKeyhole size={21} />
                                    <h3 className="font-bold">{t.privacy}</h3>
                                </div>

                                <p className="mt-3 text-sm leading-7 text-emerald-800/80 dark:text-emerald-200/80">
                                    {t.privacyText}
                                </p>
                            </div>

                            <ContactRequestForm caseId={report.id} bn={bn} />

                            <div className="rounded-2xl border border-amber-300/50 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
                                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                                    <AlertTriangle size={21} />
                                    <h3 className="font-bold">{t.safety}</h3>
                                </div>

                                <p className="mt-3 text-sm leading-7 text-amber-800/80 dark:text-amber-200/80">
                                    {t.safetyText}
                                </p>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-emerald-950 text-white">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-emerald-100/70 sm:flex-row sm:px-6 lg:px-8">
                    <Link href={`/${locale}`} className="font-bold text-white">
                        Lost & Found BD
                    </Link>

                    <p>
                        © 2026 Lost & Found BD.{" "}
                        {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                    </p>

                    <ThemeToggle />
                </div>
            </footer>
        </main>
    );
}