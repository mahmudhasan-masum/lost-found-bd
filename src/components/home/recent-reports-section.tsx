import Link from "next/link";
import { ArrowRight, MapPin, CalendarDays, Package } from "lucide-react";

import { prisma } from "@/lib/prisma";

type RecentReportsSectionProps = {
    locale: string;
    bn: boolean;
    t: {
        recent: string;
        recentTitle: string;
        recentDescription: string;
        allReports: string;
    };
};

export default async function RecentReportsSection({
    locale,
    bn,
    t,
}: RecentReportsSectionProps) {
    const reports = await prisma.report.findMany({
        where: {
            status: "ACTIVE",
        },
        orderBy: {
            createdAt: "desc",
        },
        take: 6,
        select: {
            id: true,
            type: true,
            title: true,
            images: true,
            village: true,
            union: true,
            upazila: true,
            district: true,
            incidentDate: true,
            createdAt: true,
        },
    });

    const dateFormatter = new Intl.DateTimeFormat(
        bn ? "bn-BD" : "en-US",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
        }
    );

    return (
        <section className="container-main pt-7">
            <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-bold text-primary">
                        {t.recent}
                    </p>

                    <h2 className="mt-1 text-2xl font-extrabold">
                        {t.recentTitle}
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {t.recentDescription}
                    </p>
                </div>

                <Link
                    href={`/${locale}/reports`}
                    className="hidden items-center gap-2 rounded-full border border-primary/30 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white sm:flex"
                >
                    {t.allReports}
                    <ArrowRight size={15} />
                </Link>
            </div>

            {reports.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {reports.map((report) => {
                        const isLost = report.type === "LOST";

                        const location = [
                            report.village,
                            report.union,
                            report.upazila,
                            report.district,
                        ]
                            .filter(Boolean)
                            .join(", ");

                        const reportDate =
                            report.incidentDate ?? report.createdAt;

                        const image = report.images?.[0];

                        return (
                            <Link
                                key={report.id}
                                href={`/${locale}/reports/${report.id}`}
                                className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="flex h-[100px] w-[100px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt={report.title}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <Package
                                            size={32}
                                            className="text-muted-foreground"
                                        />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <span
                                        className={`inline-block rounded-md px-2 py-1 text-[10px] font-bold text-white ${isLost
                                                ? "bg-orange-500"
                                                : "bg-primary"
                                            }`}
                                    >
                                        {isLost
                                            ? bn
                                                ? "হারানো"
                                                : "LOST"
                                            : bn
                                                ? "পাওয়া গেছে"
                                                : "FOUND"}
                                    </span>

                                    <h3 className="mt-2 truncate text-sm font-bold">
                                        {report.title}
                                    </h3>

                                    <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                                        <MapPin
                                            size={12}
                                            className="shrink-0"
                                        />

                                        <span className="truncate">
                                            {location ||
                                                (bn
                                                    ? "স্থান উল্লেখ নেই"
                                                    : "Location not specified")}
                                        </span>
                                    </p>

                                    <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                                        <CalendarDays
                                            size={12}
                                            className="shrink-0"
                                        />

                                        {dateFormatter.format(reportDate)}
                                    </p>

                                    <p className="mt-2 text-right text-[11px] font-bold text-primary">
                                        {bn
                                            ? "বিস্তারিত দেখুন"
                                            : "View Details"}{" "}
                                        →
                                    </p>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-border bg-card px-4 py-12 text-center">
                    <Package
                        size={40}
                        className="mx-auto text-muted-foreground"
                    />

                    <h3 className="mt-3 text-base font-bold">
                        {bn
                            ? "এখনো কোনো রিপোর্ট পাওয়া যায়নি"
                            : "No reports available yet"}
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {bn
                            ? "নতুন রিপোর্ট তৈরি হলে এখানে দেখা যাবে।"
                            : "New reports will appear here."}
                    </p>
                </div>
            )}

            <div className="mt-4 flex justify-center sm:hidden">
                <Link
                    href={`/${locale}/reports`}
                    className="flex items-center gap-2 rounded-full border border-primary/30 px-5 py-2 text-xs font-bold text-primary"
                >
                    {t.allReports}
                    <ArrowRight size={15} />
                </Link>
            </div>
        </section>
    );
}