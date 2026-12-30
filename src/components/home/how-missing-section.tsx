import Link from "next/link";
import {
    ArrowRight,
    Users,
    ShieldCheck,
    Search,
    FileText,
} from "lucide-react";

type HowMissingSectionProps = {
    locale: string;
    t: {
        howBadge: string;
        howTitle: string;
        step1: string;
        step1Desc: string;
        step2: string;
        step2Desc: string;
        step3: string;
        step3Desc: string;
        learnMore: string;
        missing: string;
        missingTitle: string;
        missingDescription: string;
    };
};

export default function HowMissingSection({
    locale,
    t,
}: HowMissingSectionProps) {
    const bn = locale === "bn";

    const steps = [
        {
            number: "01",
            title: t.step1,
            desc: t.step1Desc,
        },
        {
            number: "02",
            title: t.step2,
            desc: t.step2Desc,
        },
        {
            number: "03",
            title: t.step3,
            desc: t.step3Desc,
        },
    ];

    return (
        <section
            id="how-it-works"
            className="container-main pt-7"
        >
            <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">

                {/* HOW IT WORKS */}

                <div className="rounded-2xl border border-border bg-[#f5faf7] p-5 dark:bg-card sm:p-6">
                    <p className="text-xs font-bold text-primary">
                        ✦ {t.howBadge}
                    </p>

                    <h2 className="mt-1 text-2xl font-extrabold">
                        {t.howTitle}
                    </h2>

                    <div className="mt-6 grid grid-cols-3 gap-3">
                        {steps.map((step) => (
                            <div
                                key={step.number}
                                className="text-center"
                            >
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <span className="text-lg font-black">
                                        {step.number}
                                    </span>
                                </div>

                                <h3 className="mt-3 text-xs font-extrabold sm:text-sm">
                                    {step.title}
                                </h3>

                                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                                    {step.desc}
                                </p>

                                <ArrowRight
                                    size={15}
                                    className="mx-auto mt-2 text-primary"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 text-center">
                        <Link
                            href={`/${locale}/how-it-works`}
                            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                        >
                            {t.learnMore}
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>

                {/* MISSING PERSON */}

                <div className="relative flex min-h-[300px] items-center overflow-hidden rounded-2xl bg-[#e6f6eb] p-6 dark:bg-[#18392a] sm:p-8">

                    {/* BACKGROUND IMAGE */}

                    <img
                        src="https://images.unsplash.com/photo-1551632811-561732d1e306?w=900&auto=format&fit=crop"
                        alt="Person with backpack"
                        loading="lazy"
                        className="absolute inset-y-0 right-0 h-full w-[55%] object-cover object-center"
                    />

                    {/* OVERLAY */}

                    <div className="absolute inset-0 bg-gradient-to-r from-[#e6f6eb] via-[#e6f6eb]/95 to-transparent dark:from-[#18392a] dark:via-[#18392a]/95" />

                    {/* CONTENT */}

                    <div className="relative z-10 max-w-[75%] sm:max-w-[70%]">

                        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-600/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            <Users size={15} />
                            {t.missing}
                        </div>

                        <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
                            {t.missingTitle}
                        </h2>

                        <p className="mt-3 text-xs leading-6 text-muted-foreground sm:text-sm">
                            {t.missingDescription}
                        </p>

                        {/* PRIVACY NOTICE */}

                        <div className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-emerald-800 dark:text-emerald-300">
                            <ShieldCheck
                                size={17}
                                className="mt-0.5 shrink-0"
                            />

                            <span>
                                {bn
                                    ? "শুধু যাচাইকৃত ও প্রকাশের অনুমতিপ্রাপ্ত তথ্য সবার জন্য দেখানো হয়।"
                                    : "Only verified and approved information is shared publicly."}
                            </span>
                        </div>

                        {/* ACTION BUTTONS */}

                        <div className="mt-5 flex flex-wrap gap-2">

                            {/* ALL REPORTS */}

                            <Link
                                href={`/${locale}/missing-persons/all`}
                                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                            >
                                <Search size={15} />

                                {bn
                                    ? "সব রিপোর্ট দেখুন"
                                    : "Explore Reports"}

                                <ArrowRight size={14} />
                            </Link>

                            {/* MY REPORTS */}

                            <Link
                                href={`/${locale}/missing-persons`}
                                className="inline-flex items-center gap-2 rounded-full border border-emerald-700/30 bg-white/70 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-white dark:border-emerald-400/30 dark:bg-black/20 dark:text-emerald-300 dark:hover:bg-black/30"
                            >
                                <FileText size={15} />

                                {bn
                                    ? "আমার রিপোর্ট"
                                    : "My Reports"}
                            </Link>

                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}