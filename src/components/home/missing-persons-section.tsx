"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Users,
    MapPin,
    CalendarDays,
    ArrowRight,
    ImageIcon,
} from "lucide-react";

type MissingPersonReport = {
    id: string;
    caseType: "MISSING_PERSON" | "FOUND_PERSON";
    status: string;
    person: {
        name: string;
        age: number | null;
        ageIsApproximate: boolean;
        gender: string | null;
        height: string | null;
    };
    location: {
        division: string | null;
        district: string | null;
    };
    incidentDate: string | null;
    images: {
        id: string;
        imageUrl: string;
    }[];
    createdAt: string;
};

type Props = {
    locale: string;
};

export default function MissingPersonsSection({ locale }: Props) {
    const bn = locale === "bn";

    const [reports, setReports] = useState<MissingPersonReport[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadReports() {
            try {
                const response = await fetch(
                    "/api/missing-persons/public?page=1&type=",
                    { cache: "no-store" }
                );

                if (!response.ok) {
                    throw new Error("Failed to load reports");
                }

                const data = await response.json();

                if (active && data.success && Array.isArray(data.reports)) {
                    setReports(data.reports.slice(0, 4));
                }
            } catch (error) {
                console.error("Missing persons fetch error:", error);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadReports();

        return () => {
            active = false;
        };
    }, []);

    const formatDate = (date: string | null) => {
        if (!date) return bn ? "তারিখ উল্লেখ নেই" : "Date not available";

        return new Intl.DateTimeFormat(
            bn ? "bn-BD" : "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric",
            }
        ).format(new Date(date));
    };

    return (
        <section className="bg-muted/30 px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* HEADER */}
                <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            <Users size={16} />
                            {bn ? "মানবিক সহায়তা" : "Community Support"}
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                            {bn
                                ? "নিখোঁজ ও পাওয়া ব্যক্তিদের সন্ধান"
                                : "Missing & Found Persons"}
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                            {bn
                                ? "যাচাইকৃত ও প্রকাশের অনুমতিপ্রাপ্ত রিপোর্টগুলো দেখুন। তথ্য শেয়ার করার আগে দায়িত্বশীল থাকুন।"
                                : "Explore verified reports approved for public sharing. Always share information responsibly."}
                        </p>
                    </div>

                    <Link
                        href={`/${locale}/missing-persons/all`}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                    >
                        {bn ? "সব রিপোর্ট দেখুন" : "View All Reports"}
                        <ArrowRight size={17} />
                    </Link>
                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-80 animate-pulse rounded-2xl border bg-card"
                            />
                        ))}
                    </div>
                ) : reports.length === 0 ? (
                    <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
                        <Users className="mx-auto mb-4 text-muted-foreground" size={38} />

                        <p className="font-semibold">
                            {bn
                                ? "এই মুহূর্তে কোনো প্রকাশযোগ্য রিপোর্ট নেই।"
                                : "No public reports available right now."}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {reports.map((report) => {
                            const image = report.images?.[0];

                            const isMissing =
                                report.caseType === "MISSING_PERSON";

                            return (
                                <Link
                                    key={report.id}
                                    href={`/${locale}/missing-persons/${encodeURIComponent(report.id)}`}
                                    className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    {/* IMAGE */}
                                    <div className="relative h-52 overflow-hidden bg-muted">
                                        {image?.imageUrl ? (
                                            <img
                                                src={image.imageUrl}
                                                alt={report.person.name}
                                                loading="lazy"
                                                referrerPolicy="no-referrer"
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <ImageIcon
                                                    size={42}
                                                    className="text-muted-foreground/50"
                                                />
                                            </div>
                                        )}

                                        <span
                                            className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold ${isMissing
                                                    ? "bg-red-500 text-white"
                                                    : "bg-emerald-600 text-white"
                                                }`}
                                        >
                                            {isMissing
                                                ? bn
                                                    ? "নিখোঁজ"
                                                    : "Missing"
                                                : bn
                                                    ? "পাওয়া ব্যক্তি"
                                                    : "Found Person"}
                                        </span>
                                    </div>

                                    {/* CONTENT */}
                                    <div className="p-5">
                                        <h3 className="truncate text-lg font-bold transition group-hover:text-emerald-600">
                                            {report.person.name}
                                        </h3>

                                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                            {report.person.age !== null && (
                                                <span className="rounded-lg bg-muted px-2.5 py-1.5">
                                                    {bn ? "বয়স" : "Age"}:{" "}
                                                    {report.person.age}
                                                    {report.person.ageIsApproximate
                                                        ? bn
                                                            ? " (প্রায়)"
                                                            : " (approx.)"
                                                        : ""}
                                                </span>
                                            )}

                                            {report.person.gender && (
                                                <span className="rounded-lg bg-muted px-2.5 py-1.5">
                                                    {report.person.gender}
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <MapPin
                                                    size={16}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                                <span className="truncate">
                                                    {[report.location.district, report.location.division]
                                                        .filter(Boolean)
                                                        .join(", ") ||
                                                        (bn
                                                            ? "স্থান উল্লেখ নেই"
                                                            : "Location unavailable")}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <CalendarDays
                                                    size={16}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                                <span>
                                                    {formatDate(report.incidentDate)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm font-bold text-emerald-600">
                                            <span>
                                                {bn ? "বিস্তারিত দেখুন" : "View Details"}
                                            </span>
                                            <ArrowRight
                                                size={17}
                                                className="transition group-hover:translate-x-1"
                                            />
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* PRIVACY NOTICE */}
                <p className="mt-7 text-center text-xs leading-6 text-muted-foreground">
                    <ShieldNoticeText bn={bn} />
                </p>
            </div>
        </section>
    );
}

function ShieldNoticeText({ bn }: { bn: boolean }) {
    return (
        <>
            {bn
                ? "শুধু যাচাইকৃত এবং প্রকাশের অনুমতিপ্রাপ্ত তথ্য এখানে দেখানো হয়। ব্যক্তিগত যোগাযোগের তথ্য প্রকাশ করা হয় না।"
                : "Only verified and approved public information is displayed. Private contact details are never shown here."}
        </>
    );
}