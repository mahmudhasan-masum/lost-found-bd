import Link from "next/link";
import { getLocale } from "next-intl/server";
import {
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Send,
    ShieldCheck,
    Clock,
    HelpCircle,
    ArrowRight,
} from "lucide-react";

import MobileMenu from "@/components/mobile-menu";
import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

export default async function ContactPage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const links = [
        { label: bn ? "হোম" : "Home", href: `/${locale}` },
        { label: bn ? "হারানো জিনিস" : "Lost Items", href: `/${locale}/lost` },
        { label: bn ? "পাওয়া জিনিস" : "Found Items", href: `/${locale}/found` },
        {
            label: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
            href: `/${locale}/missing-persons`,
        },
        {
            label: bn ? "যেভাবে কাজ করে" : "How It Works",
            href: `/${locale}/how-it-works`,
        },
        { label: bn ? "যোগাযোগ" : "Contact", href: `/${locale}/contact` },
    ];

    const faqs = [
        {
            question: bn
                ? "কীভাবে আপনাদের সঙ্গে যোগাযোগ করব?"
                : "How can I contact you?",
            answer: bn
                ? "নিচের যোগাযোগ ফর্মটি দেখুন। এছাড়াও আমাদের ইমেইলের মাধ্যমে যোগাযোগ করতে পারবেন।"
                : "You can use the contact form below or reach us through our email.",
        },
        {
            question: bn
                ? "আমার ব্যক্তিগত তথ্য কি নিরাপদ থাকবে?"
                : "Will my personal information remain safe?",
            answer: bn
                ? "আমরা ব্যবহারকারীর ব্যক্তিগত তথ্যের গোপনীয়তা ও নিরাপত্তাকে গুরুত্ব দিই।"
                : "We take user privacy and personal information security seriously.",
        },
        {
            question: bn
                ? "কোনো সমস্যা হলে কী করব?"
                : "What should I do if I face a problem?",
            answer: bn
                ? "সমস্যার বিস্তারিত লিখে আমাদের সঙ্গে যোগাযোগ করুন।"
                : "Contact us with the details of your issue so we can review it.",
        },
    ];

    return (
        <main className="min-h-screen bg-background text-foreground">
            {/* Navbar */}
            <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href={`/${locale}`} className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                            <ShieldCheck size={23} />
                        </div>

                        <div>
                            <p className="text-lg font-extrabold tracking-tight">
                                Lost & Found <span className="text-emerald-600">BD</span>
                            </p>
                            <p className="text-[10px] font-medium tracking-wider text-muted-foreground">
                                {bn ? "নিরাপদে খুঁজে পাওয়ার প্ল্যাটফর্ম" : "RECONNECT WITH TRUST"}
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-5 xl:flex">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`text-sm font-medium transition-colors hover:text-emerald-600 ${link.href === `/${locale}/contact`
                                    ? "font-bold text-emerald-600"
                                    : "text-muted-foreground"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <div className="hidden sm:block">
                            <LanguageSwitcher />
                        </div>

                        <Link
                            href={`/${locale}/login`}
                            className="hidden rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 sm:inline-flex"
                        >
                            {bn ? "লগইন" : "Login"}
                        </Link>

                        <MobileMenu locale={locale} bn={bn} />
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-800">
                <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
                <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-green-300/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-emerald-200">
                        <MessageCircle size={28} />
                    </div>

                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">
                        {bn ? "আমরা আপনার পাশে আছি" : "WE ARE HERE TO HELP"}
                    </p>

                    <h1 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                        {bn
                            ? "আমাদের সঙ্গে যোগাযোগ করুন"
                            : "Get in Touch With Us"}
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-emerald-100/80 sm:text-base">
                        {bn
                            ? "আপনার কোনো প্রশ্ন, পরামর্শ অথবা সমস্যা থাকলে আমাদের জানান। একটি নিরাপদ ও সুন্দর কমিউনিটি গড়ে তুলতে আপনার মতামত আমাদের কাছে গুরুত্বপূর্ণ।"
                            : "Have a question, suggestion, or issue? Let us know. Your feedback helps us build a safer and better community."}
                    </p>
                </div>
            </section>

            {/* Contact Content */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
                    {/* Contact Form */}
                    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9">
                        <div className="mb-8">
                            <span className="text-sm font-bold text-emerald-600">
                                {bn ? "আপনার বার্তা" : "YOUR MESSAGE"}
                            </span>

                            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                                {bn ? "আমাদের বার্তা পাঠান" : "Send Us a Message"}
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                {bn
                                    ? "নিচের তথ্যগুলো পূরণ করে আপনার বার্তা লিখুন।"
                                    : "Fill in the information below and write your message."}
                            </p>
                        </div>

                        <form className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        {bn ? "আপনার নাম" : "Your Name"}
                                    </label>

                                    <input
                                        id="name"
                                        type="text"
                                        placeholder={bn ? "আপনার নাম লিখুন" : "Enter your name"}
                                        className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                                        disabled
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        {bn ? "ইমেইল ঠিকানা" : "Email Address"}
                                    </label>

                                    <input
                                        id="email"
                                        type="email"
                                        placeholder={bn ? "আপনার ইমেইল লিখুন" : "Enter your email"}
                                        className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                                        disabled
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="subject"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    {bn ? "বিষয়" : "Subject"}
                                </label>

                                <input
                                    id="subject"
                                    type="text"
                                    placeholder={bn ? "বার্তার বিষয় লিখুন" : "Enter message subject"}
                                    className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                                    disabled
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="message"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    {bn ? "আপনার বার্তা" : "Your Message"}
                                </label>

                                <textarea
                                    id="message"
                                    rows={6}
                                    placeholder={
                                        bn
                                            ? "আপনার সমস্যা বা পরামর্শ বিস্তারিত লিখুন..."
                                            : "Write your message or suggestion..."
                                    }
                                    className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                                    disabled
                                />
                            </div>

                            <button
                                type="button"
                                disabled
                                className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white opacity-60"
                            >
                                <Send size={17} />
                                {bn ? "বার্তা পাঠান" : "Send Message"}
                            </button>

                            <p className="text-center text-xs text-muted-foreground">
                                {bn
                                    ? "বার্তা পাঠানোর সুবিধাটি পরবর্তী ধাপে চালু করা হবে।"
                                    : "Message submission will be enabled in a later step."}
                            </p>
                        </form>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-6">
                        <div>
                            <span className="text-sm font-bold text-emerald-600">
                                {bn ? "যোগাযোগের তথ্য" : "CONTACT INFORMATION"}
                            </span>

                            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                                {bn ? "কীভাবে আমাদের পাবেন?" : "How Can You Reach Us?"}
                            </h2>

                            <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                {bn
                                    ? "আমাদের প্ল্যাটফর্ম সম্পর্কিত যেকোনো বিষয়ে যোগাযোগ করতে পারেন।"
                                    : "You can reach out to us regarding any matter related to our platform."}
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                    <Mail size={22} />
                                </div>

                                <div>
                                    <h3 className="font-bold">
                                        {bn ? "ইমেইল" : "Email"}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {bn
                                            ? "আমাদের অফিসিয়াল ইমেইল পরবর্তীতে যুক্ত হবে।"
                                            : "Our official email will be added later."}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                    <MapPin size={22} />
                                </div>

                                <div>
                                    <h3 className="font-bold">
                                        {bn ? "অবস্থান" : "Location"}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {bn
                                            ? "বাংলাদেশ"
                                            : "Bangladesh"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                    <Clock size={22} />
                                </div>

                                <div>
                                    <h3 className="font-bold">
                                        {bn ? "সাপোর্ট সময়" : "Support Hours"}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {bn
                                            ? "সাপোর্টের সময়সূচি পরবর্তীতে জানানো হবে।"
                                            : "Support hours will be announced later."}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Privacy Notice */}
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40">
                            <div className="flex items-center gap-3">
                                <ShieldCheck className="text-emerald-700 dark:text-emerald-400" size={25} />
                                <h3 className="font-bold text-emerald-900 dark:text-emerald-300">
                                    {bn ? "আপনার গোপনীয়তা" : "Your Privacy Matters"}
                                </h3>
                            </div>

                            <p className="mt-3 text-sm leading-7 text-emerald-900/80 dark:text-emerald-200/80">
                                {bn
                                    ? "যোগাযোগের সময় অপ্রয়োজনীয় ব্যক্তিগত তথ্য, পাসওয়ার্ড, OTP, NID বা ব্যাংকিং তথ্য শেয়ার করবেন না।"
                                    : "Do not share unnecessary personal information, passwords, OTPs, NID details, or banking information when contacting us."}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="border-y border-border bg-muted/30 py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                            <HelpCircle size={24} />
                        </div>

                        <span className="text-sm font-bold text-emerald-600">
                            FAQ
                        </span>

                        <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                            {bn ? "সাধারণ কিছু প্রশ্ন" : "Frequently Asked Questions"}
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className="rounded-2xl border border-border bg-card p-5 sm:p-6"
                            >
                                <h3 className="font-bold">
                                    {faq.question}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 to-green-700 px-6 py-12 text-center sm:px-12">
                    <div className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/5" />

                    <div className="relative">
                        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                            {bn
                                ? "একসঙ্গে গড়ে তুলি নিরাপদ বাংলাদেশ"
                                : "Together, Let's Build a Safer Bangladesh"}
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-emerald-100/80">
                            {bn
                                ? "আপনার হারানো জিনিস খুঁজুন অথবা পাওয়া জিনিসের তথ্য শেয়ার করে অন্যকে সাহায্য করুন।"
                                : "Find your lost belongings or help someone by sharing information about an item you found."}
                        </p>

                        <Link
                            href={`/${locale}/lost`}
                            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
                        >
                            {bn ? "হারানো জিনিস খুঁজুন" : "Explore Lost Items"}
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            {/* Premium Footer */}
            <footer className="relative overflow-hidden bg-[#052e24] text-white">

                {/* Background Decoration */}
                <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-green-400/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                    {/* Main Footer */}
                    <div className="grid gap-12 border-b border-white/10 py-16 sm:grid-cols-2 lg:grid-cols-4">

                        {/* Brand */}
                        <div className="lg:col-span-2">
                            <Link href={`/${locale}`} className="inline-flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                                    <ShieldCheck size={27} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-extrabold tracking-tight">
                                        Lost & Found <span className="text-emerald-400">BD</span>
                                    </h2>
                                    <p className="mt-0.5 text-[10px] font-medium tracking-[0.2em] text-emerald-300/70">
                                        RECONNECT WITH TRUST
                                    </p>
                                </div>
                            </Link>

                            <p className="mt-6 max-w-md text-sm leading-7 text-emerald-100/65">
                                {bn
                                    ? "হারানো জিনিস খুঁজে পাওয়া এবং অন্যকে সাহায্য করার একটি নিরাপদ ও নির্ভরযোগ্য প্ল্যাটফর্ম। আপনার সহযোগিতায় তৈরি হোক একটি সুন্দর বাংলাদেশ।"
                                    : "A safe and trusted platform to reconnect people with their lost belongings. Together, we can build a better Bangladesh."}
                            </p>

                            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                <span className="text-xs font-medium text-emerald-300">
                                    {bn ? "বাংলাদেশব্যাপী সেবা" : "Serving Across Bangladesh"}
                                </span>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h3 className="mb-6 text-base font-bold">
                                {bn ? "গুরুত্বপূর্ণ লিংক" : "Quick Links"}
                            </h3>

                            <div className="flex flex-col gap-4">
                                {[
                                    { label: bn ? "হোম" : "Home", href: `/${locale}` },
                                    { label: bn ? "হারানো জিনিস" : "Lost Items", href: `/${locale}/lost` },
                                    { label: bn ? "পাওয়া জিনিস" : "Found Items", href: `/${locale}/found` },
                                    {
                                        label: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
                                        href: `/${locale}/missing-persons`,
                                    },
                                ].map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="w-fit text-sm text-emerald-100/65 transition-all hover:translate-x-1 hover:text-emerald-400"
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Support */}
                        <div>
                            <h3 className="mb-6 text-base font-bold">
                                {bn ? "সহায়তা ও তথ্য" : "Help & Information"}
                            </h3>

                            <div className="flex flex-col gap-4">
                                <Link
                                    href={`/${locale}/how-it-works`}
                                    className="w-fit text-sm text-emerald-100/65 transition-all hover:translate-x-1 hover:text-emerald-400"
                                >
                                    {bn ? "যেভাবে কাজ করে" : "How It Works"}
                                </Link>

                                <Link
                                    href={`/${locale}/contact`}
                                    className="w-fit text-sm text-emerald-100/65 transition-all hover:translate-x-1 hover:text-emerald-400"
                                >
                                    {bn ? "যোগাযোগ করুন" : "Contact Us"}
                                </Link>

                                <div className="mt-2 flex items-start gap-3">
                                    <ShieldCheck
                                        size={20}
                                        className="mt-0.5 shrink-0 text-emerald-400"
                                    />

                                    <p className="max-w-[190px] text-xs leading-6 text-emerald-100/55">
                                        {bn
                                            ? "আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে গুরুত্বপূর্ণ।"
                                            : "Your privacy and safety matter to us."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Footer */}
                    <div className="flex flex-col items-center justify-between gap-4 py-7 text-center sm:flex-row sm:text-left">

                        <p className="text-xs text-emerald-100/50">
                            © {new Date().getFullYear()} Lost & Found BD.{" "}
                            {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                        </p>

                        <p className="text-xs font-medium text-emerald-100/50">
                            {bn
                                ? "মানুষের পাশে, মানবতার জন্য।"
                                : "Connecting People, Helping Humanity."}
                        </p>

                    </div>
                </div>
            </footer>
        </main>
    );
}