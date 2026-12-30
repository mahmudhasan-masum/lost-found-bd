import Link from "next/link";
import { getLocale } from "next-intl/server";
import {
    Search,
    PackageSearch,
    PackageCheck,
    UserRoundCheck,
    MessageCircle,
    ShieldCheck,
    LockKeyhole,
    HeartHandshake,
    ArrowRight,
    CheckCircle2,
    FileSearch,
    Handshake,
    Plus,
    CircleHelp,
} from "lucide-react";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

export default async function HowItWorksPage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const t = {
        home: bn ? "হোম" : "Home",
        lost: bn ? "হারানো জিনিস" : "Lost Items",
        found: bn ? "পাওয়া জিনিস" : "Found Items",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        how: bn ? "যেভাবে কাজ করে" : "How It Works",
        contact: bn ? "যোগাযোগ" : "Contact",

        badge: bn ? "সহজ, নিরাপদ ও সহযোগিতামূলক" : "Simple, Safe & Collaborative",

        heading: bn
            ? "Lost & Found BD যেভাবে কাজ করে"
            : "How Lost & Found BD Works",

        subtitle: bn
            ? "হারানো জিনিস খুঁজে পাওয়া থেকে শুরু করে প্রকৃত মালিকের হাতে ফিরিয়ে দেওয়া পর্যন্ত প্রতিটি ধাপ সহজভাবে বুঝে নিন।"
            : "Understand every step, from reporting a lost item to safely returning it to its rightful owner.",

        lostTitle: bn ? "কোনো জিনিস হারিয়েছেন?" : "Lost Something?",
        lostDescription: bn
            ? "আপনার হারানো জিনিসের একটি রিপোর্ট তৈরি করুন। প্রয়োজনীয় তথ্য ও নিরাপদ ছবি যুক্ত করুন।"
            : "Create a report for your lost item. Add the necessary information and a safe image.",

        foundTitle: bn ? "কোনো জিনিস পেয়েছেন?" : "Found Something?",
        foundDescription: bn
            ? "পাওয়া জিনিসের তথ্য দিন, যাতে প্রকৃত মালিক সেটি খুঁজে পেতে পারেন।"
            : "Report the item you found so its rightful owner can identify and claim it.",

        steps: bn ? "কাজ করার ধাপ" : "How It Works",
        stepsSubtitle: bn
            ? "মাত্র কয়েকটি সহজ ধাপে আমাদের প্ল্যাটফর্ম ব্যবহার করুন।"
            : "Use our platform in just a few simple steps.",

        step1: bn ? "অ্যাকাউন্ট তৈরি করুন" : "Create an Account",
        step1Desc: bn
            ? "প্রথমে একটি অ্যাকাউন্ট তৈরি করুন অথবা লগইন করুন।"
            : "First, create an account or log in to your existing account.",

        step2: bn ? "রিপোর্ট তৈরি করুন" : "Create a Report",
        step2Desc: bn
            ? "Lost অথবা Found নির্বাচন করে জিনিসের প্রয়োজনীয় তথ্য দিন।"
            : "Choose Lost or Found and provide the necessary item information.",

        step3: bn ? "ম্যাচ খুঁজুন" : "Find a Match",
        step3Desc: bn
            ? "রিপোর্টের তথ্য ব্যবহার করে সম্ভাব্য মিল খুঁজে দেখুন। মিল পাওয়া মানেই মালিকানা প্রমাণ নয়।"
            : "Explore possible matches using report information. A match does not prove ownership.",

        step4: bn ? "মালিকানা যাচাই করুন" : "Verify Ownership",
        step4Desc: bn
            ? "জিনিসের এমন কিছু তথ্য যাচাই করুন যা প্রকৃত মালিক জানেন, কিন্তু রিপোর্টে প্রকাশ করা হয়নি।"
            : "Verify details that the rightful owner knows but that were not publicly disclosed.",

        step5: bn ? "নিরাপদে ফেরত দিন" : "Return It Safely",
        step5Desc: bn
            ? "যাচাই সম্পন্ন হলে নিরাপদ ও সম্মতিপূর্ণ উপায়ে জিনিসটি ফেরত দিন।"
            : "After verification, arrange a safe and mutually agreed handover.",

        security: bn ? "নিরাপত্তা ও গোপনীয়তা" : "Safety & Privacy",
        securitySubtitle: bn
            ? "আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে গুরুত্বপূর্ণ।"
            : "Protecting your personal information is important.",

        security1: bn ? "ব্যক্তিগত তথ্য সুরক্ষিত রাখুন" : "Protect Personal Information",
        security1Desc: bn
            ? "ফোন নম্বর, বাসার ঠিকানা, জাতীয় পরিচয়পত্র বা সংবেদনশীল কাগজপত্র প্রকাশ্যে শেয়ার করবেন না।"
            : "Never publicly share phone numbers, home addresses, national IDs, or sensitive documents.",

        security2: bn ? "মালিকানা যাচাই করুন" : "Verify Ownership",
        security2Desc: bn
            ? "শুধু ছবি বা বর্ণনা দেখে কাউকে প্রকৃত মালিক হিসেবে ধরে নেবেন না।"
            : "Do not assume someone is the rightful owner based only on a photo or description.",

        security3: bn ? "নিরাপদ স্থানে দেখা করুন" : "Meet in a Safe Place",
        security3Desc: bn
            ? "জিনিস হস্তান্তরের জন্য পরিচিত ও জনসমাগমপূর্ণ নিরাপদ স্থান বেছে নিন।"
            : "Choose a familiar, public, and safe place for item handovers.",

        security4: bn ? "সন্দেহজনক কিছু রিপোর্ট করুন" : "Report Suspicious Activity",
        security4Desc: bn
            ? "প্রতারণা বা সন্দেহজনক আচরণ দেখলে আমাদের জানান।"
            : "Let us know if you encounter fraud or suspicious behavior.",

        faq: bn ? "সাধারণ কিছু প্রশ্ন" : "Frequently Asked Questions",

        faq1: bn
            ? "রিপোর্ট তৈরি করতে কি টাকা লাগে?"
            : "Does creating a report cost money?",

        faq1Answer: bn
            ? "রিপোর্ট তৈরি করার জন্য কোনো অর্থ নেওয়া হয় না।"
            : "Creating a report does not require any payment.",

        faq2: bn
            ? "কেউ দাবি করলেই কি জিনিস দিয়ে দিতে হবে?"
            : "Should I hand over an item to anyone who claims it?",

        faq2Answer: bn
            ? "না। জিনিসের গোপন বৈশিষ্ট্য ও মালিকানার প্রমাণ যাচাই করে তারপর সিদ্ধান্ত নিন।"
            : "No. Verify private item details and ownership evidence before making a decision.",

        faq3: bn
            ? "আমার ব্যক্তিগত তথ্য কি সবাই দেখতে পাবে?"
            : "Can everyone see my personal information?",

        faq3Answer: bn
            ? "ব্যক্তিগত তথ্য প্রকাশ্যে না দেওয়াই নিরাপদ। সংবেদনশীল তথ্য প্রকাশের আগে অনুমতি ও যাচাই প্রয়োজন।"
            : "Avoid publishing personal information. Sensitive information requires authorization and review.",

        faq4: bn
            ? "নিখোঁজ ব্যক্তির জরুরি ক্ষেত্রে কী করব?"
            : "What should I do in an urgent missing-person case?",

        faq4Answer: bn
            ? "দ্রুত স্থানীয় পুলিশ বা আইনশৃঙ্খলা রক্ষাকারী বাহিনীর সঙ্গে যোগাযোগ করুন। আমাদের প্ল্যাটফর্ম জরুরি সেবার বিকল্প নয়।"
            : "Contact local police or law enforcement promptly. Our platform is not a replacement for emergency services.",

        ctaTitle: bn
            ? "আপনি কি হারানো বা পাওয়া জিনিসের রিপোর্ট করতে চান?"
            : "Ready to Report a Lost or Found Item?",

        ctaDescription: bn
            ? "আপনার একটি রিপোর্ট অন্য কাউকে তার প্রয়োজনীয় জিনিস ফিরে পেতে সাহায্য করতে পারে।"
            : "Your report could help someone recover something important.",

        lostButton: bn ? "হারানো জিনিস রিপোর্ট" : "Report Lost Item",
        foundButton: bn ? "পাওয়া জিনিস রিপোর্ট" : "Report Found Item",

        footerDescription: bn
            ? "হারানো জিনিস খুঁজে পেতে এবং পাওয়া জিনিস প্রকৃত মালিকের কাছে ফিরিয়ে দিতে বাংলাদেশের মানুষের জন্য একটি সহযোগিতামূলক প্ল্যাটফর্ম।"
            : "A community platform helping people across Bangladesh find lost belongings and return found items to their rightful owners.",

        quickLinks: bn ? "গুরুত্বপূর্ণ লিংক" : "Quick Links",
        support: bn ? "সহায়তা" : "Support",
    };

    const steps = [
        {
            number: "01",
            icon: UserRoundCheck,
            title: t.step1,
            description: t.step1Desc,
        },
        {
            number: "02",
            icon: FileSearch,
            title: t.step2,
            description: t.step2Desc,
        },
        {
            number: "03",
            icon: Search,
            title: t.step3,
            description: t.step3Desc,
        },
        {
            number: "04",
            icon: ShieldCheck,
            title: t.step4,
            description: t.step4Desc,
        },
        {
            number: "05",
            icon: Handshake,
            title: t.step5,
            description: t.step5Desc,
        },
    ];

    const safetyItems = [
        {
            icon: LockKeyhole,
            title: t.security1,
            description: t.security1Desc,
        },
        {
            icon: ShieldCheck,
            title: t.security2,
            description: t.security2Desc,
        },
        {
            icon: HeartHandshake,
            title: t.security3,
            description: t.security3Desc,
        },
        {
            icon: AlertTriangleIcon,
            title: t.security4,
            description: t.security4Desc,
        },
    ];

    const faqs = [
        { question: t.faq1, answer: t.faq1Answer },
        { question: t.faq2, answer: t.faq2Answer },
        { question: t.faq3, answer: t.faq3Answer },
        { question: t.faq4, answer: t.faq4Answer },
    ];

    return (
        <main className="min-h-screen bg-background text-foreground">
            {/* Navbar */}
            <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href={`/${locale}`} className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                            <PackageCheck size={23} />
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
                        <Link href={`/${locale}`} className="text-sm font-medium text-muted-foreground hover:text-emerald-600">
                            {t.home}
                        </Link>
                        <Link href={`/${locale}/lost`} className="text-sm font-medium text-muted-foreground hover:text-emerald-600">
                            {t.lost}
                        </Link>
                        <Link href={`/${locale}/found`} className="text-sm font-medium text-muted-foreground hover:text-emerald-600">
                            {t.found}
                        </Link>
                        <Link href={`/${locale}/missing-persons`} className="text-sm font-medium text-muted-foreground hover:text-emerald-600">
                            {t.missing}
                        </Link>
                        <Link href={`/${locale}/how-it-works`} className="text-sm font-bold text-emerald-600">
                            {t.how}
                        </Link>
                        <Link href={`/${locale}/contact`} className="text-sm font-medium text-muted-foreground hover:text-emerald-600">
                            {t.contact}
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <Link
                            href={`/${locale}/login`}
                            className="hidden rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-accent sm:inline-flex"
                        >
                            {bn ? "লগইন" : "Login"}
                        </Link>
                        <MobileMenu locale={locale} bn={bn} />
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden bg-emerald-950 text-white">
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
                <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">
                    <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                        <HeartHandshake size={17} />
                        {t.badge}
                    </div>

                    <h2 className="mx-auto max-w-4xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                        {t.heading}
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                        {t.subtitle}
                    </p>
                </div>
            </section>

            {/* Lost and Found Introduction */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid gap-7 md:grid-cols-2">
                    <div className="rounded-3xl border border-border bg-card p-7 transition hover:shadow-xl sm:p-9">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950">
                            <PackageSearch size={28} />
                        </div>

                        <h3 className="mt-6 text-2xl font-extrabold">{t.lostTitle}</h3>

                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            {t.lostDescription}
                        </p>

                        <Link
                            href={`/${locale}/lost`}
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                        >
                            {t.lost}
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="rounded-3xl border border-border bg-card p-7 transition hover:shadow-xl sm:p-9">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                            <PackageCheck size={28} />
                        </div>

                        <h3 className="mt-6 text-2xl font-extrabold">{t.foundTitle}</h3>

                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            {t.foundDescription}
                        </p>

                        <Link
                            href={`/${locale}/found`}
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                        >
                            {t.found}
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Steps */}
            <section className="bg-muted/40 py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto mb-12 max-w-2xl text-center">
                        <span className="text-sm font-bold text-emerald-600">{t.steps}</span>
                        <h2 className="mt-3 text-3xl font-extrabold">{t.steps}</h2>
                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            {t.stepsSubtitle}
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {steps.map((step) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.number}
                                    className="relative rounded-2xl border border-border bg-card p-7 transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                            <Icon size={24} />
                                        </div>
                                        <span className="text-3xl font-black text-emerald-600/20">
                                            {step.number}
                                        </span>
                                    </div>

                                    <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                        {step.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Safety */}
            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        <ShieldCheck size={28} />
                    </div>

                    <h2 className="mt-5 text-3xl font-extrabold">{t.security}</h2>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                        {t.securitySubtitle}
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    {safetyItems.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="flex gap-5 rounded-2xl border border-border bg-card p-6"
                            >
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                    <Icon size={23} />
                                </div>

                                <div>
                                    <h3 className="font-bold">{item.title}</h3>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-muted/40 py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6">
                    <div className="mb-10 text-center">
                        <CircleHelp className="mx-auto text-emerald-600" size={35} />
                        <h2 className="mt-4 text-3xl font-extrabold">{t.faq}</h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <details
                                key={index}
                                className="group rounded-2xl border border-border bg-card p-5"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                                    {faq.question}
                                    <Plus
                                        size={20}
                                        className="shrink-0 text-emerald-600 transition group-open:rotate-45"
                                    />
                                </summary>

                                <p className="mt-4 border-t border-border pt-4 text-sm leading-7 text-muted-foreground">
                                    {faq.answer}
                                </p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-emerald-950 px-6 py-12 text-white sm:px-12 lg:py-16">
                    <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

                    <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                            <h2 className="text-2xl font-extrabold sm:text-3xl">
                                {t.ctaTitle}
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-emerald-100/80">
                                {t.ctaDescription}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Link
                                href={`/${locale}/lost`}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-100"
                            >
                                {t.lostButton}
                                <ArrowRight size={17} />
                            </Link>

                            <Link
                                href={`/${locale}/found`}
                                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-400"
                            >
                                {t.foundButton}
                                <ArrowRight size={17} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-emerald-950 text-white">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
                    <div>
                        <Link href={`/${locale}`} className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
                                <PackageCheck size={22} />
                            </div>
                            <span className="text-lg font-extrabold">Lost & Found BD</span>
                        </Link>

                        <p className="mt-5 text-sm leading-7 text-emerald-100/70">
                            {t.footerDescription}
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">{t.quickLinks}</h3>
                        <div className="flex flex-col gap-3 text-sm text-emerald-100/70">
                            <Link href={`/${locale}`} className="hover:text-white">{t.home}</Link>
                            <Link href={`/${locale}/lost`} className="hover:text-white">{t.lost}</Link>
                            <Link href={`/${locale}/found`} className="hover:text-white">{t.found}</Link>
                            <Link href={`/${locale}/missing-persons`} className="hover:text-white">{t.missing}</Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">{t.support}</h3>
                        <div className="flex flex-col gap-3 text-sm text-emerald-100/70">
                            <Link href={`/${locale}/how-it-works`} className="hover:text-white">{t.how}</Link>
                            <Link href={`/${locale}/contact`} className="hover:text-white">{t.contact}</Link>
                            <Link href={`/${locale}/privacy`} className="hover:text-white">
                                {bn ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
                            </Link>
                            <Link href={`/${locale}/terms`} className="hover:text-white">
                                {bn ? "শর্তাবলি" : "Terms & Conditions"}
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold">
                            {bn ? "নিরাপদ প্ল্যাটফর্ম" : "Safe Platform"}
                        </h3>

                        <div className="flex items-start gap-3 text-sm leading-7 text-emerald-100/70">
                            <ShieldCheck size={22} className="mt-1 shrink-0 text-emerald-400" />
                            <p>{t.security1Desc}</p>
                        </div>

                        <div className="mt-5">
                            <ThemeToggle />
                        </div>
                    </div>
                </div>

                <div className="border-t border-emerald-800/60">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-emerald-100/60 sm:flex-row sm:px-6 lg:px-8">
                        <p>
                            © 2026 Lost & Found BD.{" "}
                            {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                        </p>
                        <p>
                            {bn ? "মানুষের জন্য, মানুষের পাশে।" : "Together, helping people."}
                        </p>
                    </div>
                </div>
            </footer>
        </main>
    );
}

function AlertTriangleIcon({
    size = 24,
    className,
}: {
    size?: number;
    className?: string;
}) {
    return <ShieldCheck size={size} className={className} />;
}