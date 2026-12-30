import Link from "next/link";
import { getLocale } from "next-intl/server";
import MobileMenu from "@/components/mobile-menu";

import ThemeToggle from "@/components/theme-toggle";
import LanguageSwitcher from "@/components/language-switcher";

import {
    HeartHandshake,
    Home,
    Search,
    Bell,
    UserRound,
    MapPin,
    CalendarDays,
    ArrowRight,
    Smartphone,
    Wallet,
    FileText,
    KeyRound,
    Watch,
    ShoppingBag,
    Package,
    ShieldCheck,
    Users,
    Headset,
    Handshake,
    Menu,
    ChevronDown,
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/home/hero-section";
import SearchSection from "@/components/home/search-section";
import LostFoundCards from "@/components/home/lost-found-cards";
import CategoriesSection from "@/components/home/categories-section";
import RecentReportsSection from "@/components/home/recent-reports-section";
import HowMissingSection from "@/components/home/how-missing-section";
import TrustStrip from "@/components/home/trust-strip";
import MissingPersonsSection from "@/components/home/missing-persons-section";

const memorialImage =
    "https://commons.wikimedia.org/wiki/Special:FilePath/National%20Martyrs%27%20Memorial.jpg";

const categories = [
    {
        name: "ইলেকট্রনিক্স",
        en: "Electronics",
        sub: "মোবাইল, ল্যাপটপ",
        icon: Smartphone,
    },
    {
        name: "মানিব্যাগ",
        en: "Wallet",
        sub: "টাকা ও কার্ড",
        icon: Wallet,
    },
    {
        name: "ডকুমেন্ট",
        en: "Documents",
        sub: "NID, সার্টিফিকেট",
        icon: FileText,
    },
    {
        name: "চাবি",
        en: "Keys",
        sub: "বিভিন্ন চাবি",
        icon: KeyRound,
    },
    {
        name: "ঘড়ি ও অলংকার",
        en: "Accessories",
        sub: "ঘড়ি, আংটি",
        icon: Watch,
    },
    {
        name: "ব্যাগ",
        en: "Bags",
        sub: "ব্যাগ ও লাগেজ",
        icon: ShoppingBag,
    },
];



export default async function HomePage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const t = {
        home: bn ? "হোম" : "Home",
        lost: bn ? "হারানো জিনিস" : "Lost Items",
        found: bn ? "পাওয়া জিনিস" : "Found Items",
        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        how: bn ? "যেভাবে কাজ করে" : "How It Works",
        contact: bn ? "যোগাযোগ" : "Contact",
        login: bn ? "লগইন / রেজিস্ট্রেশন" : "Login / Register",

        heroBadge: bn
            ? "বাংলাদেশের হারানো-পাওয়া প্ল্যাটফর্ম"
            : "Bangladesh's Lost & Found Platform",

        hero1: bn ? "হারানো জিনিস" : "Lost Something?",
        hero2: bn ? "খুঁজে পেতে," : "Find It Here.",
        hero3: bn ? "পাশে আছি আমরা!" : "We Are Here to Help!",

        heroDescription: bn
            ? "আপনার হারানো জিনিস খুঁজে পেতে অথবা পাওয়া জিনিসের প্রকৃত মালিককে খুঁজে দিতে আমাদের সঙ্গে যুক্ত হোন।"
            : "Join our community to find your lost belongings or help return found items to their rightful owners.",

        report: bn ? "রিপোর্ট করুন" : "Create Report",
        browse: bn ? "খুঁজে দেখুন" : "Browse Items",

        searchPlaceholder: bn
            ? "কী হারিয়েছেন বা পেয়েছেন?"
            : "What have you lost or found?",

        allDistricts: bn ? "সব জেলা" : "All Districts",
        allDates: bn ? "সব তারিখ" : "All Dates",
        search: bn ? "খুঁজুন" : "Search",

        lostQuestion: bn ? "হারিয়েছেন?" : "Lost something?",
        foundQuestion: bn ? "পেয়েছেন?" : "Found something?",

        lostDescription: bn
            ? "আপনার হারানো জিনিসের রিপোর্ট করুন এবং খুঁজে পান!"
            : "Report your lost item and find it!",

        foundDescription: bn
            ? "পাওয়া জিনিসের রিপোর্ট করুন এবং মালিক খুঁজে পেতে সাহায্য করুন।"
            : "Report found items and help reunite them with their owners.",

        categories: bn ? "ক্যাটাগরি" : "Categories",
        categoryTitle: bn
            ? "কী ধরনের জিনিস খুঁজছেন?"
            : "What Are You Looking For?",

        categoryDescription: bn
            ? "নিচ থেকে ক্যাটাগরি সিলেক্ট করুন"
            : "Select a category to explore",

        allCategories: bn ? "সব ক্যাটাগরি" : "All Categories",

        recent: bn ? "সাম্প্রতিক রিপোর্ট" : "Recent Reports",
        recentTitle: bn ? "নতুন রিপোর্টসমূহ" : "Latest Reports",

        recentDescription: bn
            ? "সাম্প্রতিক তৈরি করা হারানো ও পাওয়া জিনিসের রিপোর্ট দেখুন।"
            : "Explore recently submitted lost and found reports.",

        allReports: bn ? "সব রিপোর্ট দেখুন" : "View All Reports",

        howBadge: bn ? "সহজ তিনটি ধাপ" : "Three Simple Steps",
        howTitle: bn ? "যেভাবে কাজ করে" : "How It Works",

        step1: bn ? "রিপোর্ট তৈরি করুন" : "Create a Report",
        step1Desc: bn ? "তথ্য দিয়ে রিপোর্ট করুন" : "Submit your item details",

        step2: bn ? "মিল খুঁজে নিন" : "Find a Match",
        step2Desc: bn ? "অন্যান্য রিপোর্ট দেখুন" : "Explore related reports",

        step3: bn ? "যোগাযোগ করুন" : "Get Connected",
        step3Desc: bn ? "নিরাপদে যোগাযোগ করুন" : "Connect safely",

        learnMore: bn ? "বিস্তারিত জানুন" : "Learn More",

        missingTitle: bn
            ? "নিখোঁজ ব্যক্তির সন্ধানে পাশে থাকুন!"
            : "Help Find Missing People!",

        missingDescription: bn
            ? "নিখোঁজ ব্যক্তির তথ্য যাচাই ও নিরাপত্তাকে গুরুত্ব দিয়ে প্রয়োজনীয় সহায়তায় এগিয়ে আসুন।"
            : "Help responsibly share verified information while respecting privacy and safety.",

        safe: bn ? "তথ্য সুরক্ষিত" : "Data Protected",
        safeSub: bn ? "আপনার তথ্য নিরাপদ" : "Your data stays safe",

        community: bn ? "সবার জন্য উন্মুক্ত" : "Open to Everyone",
        communitySub: bn ? "আমরা সাহায্য করি" : "A helpful community",

        support: bn ? "২৪/৭ সহায়তা" : "24/7 Support",
        supportSub: bn ? "সর্বদা পাশে" : "Always here",

        trusted: bn ? "বিশ্বাসযোগ্য প্ল্যাটফর্ম" : "Trusted Platform",
        trustedSub: bn ? "নিরাপদ ও নির্ভরযোগ্য" : "Safe and reliable",

        quickLinks: bn ? "দ্রুত লিংক" : "Quick Links",
        help: bn ? "সহায়তা" : "Help",
        important: bn ? "গুরুত্বপূর্ণ" : "Important",

        privacy: "Privacy Policy",
        terms: "Terms & Conditions",
        communityGuidelines: "Community Guidelines",

        copyright: bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved.",
    };

    return (
        <main className="min-h-screen overflow-x-hidden bg-background text-foreground">

            {/* NAVBAR */}

            <Navbar />

            {/* HERO */}

            <HeroSection locale={locale} t={t} />

            {/* SEARCH BAR */}

            <SearchSection locale={locale} t={t} />

            {/* LOST AND FOUND CARDS */}

            <LostFoundCards locale={locale} t={t} />

            {/* CATEGORIES */}

            <CategoriesSection locale={locale} bn={bn} t={t} />

            {/* RECENT REPORTS */}

            <RecentReportsSection locale={locale} bn={bn} t={t} />
            {/* MISSING & FOUND PERSONS */}

            <MissingPersonsSection locale={locale} />

            {/* HOW IT WORKS + MISSING PERSON */}

            <HowMissingSection locale={locale} t={t} />

            {/* TRUST STRIP */}

            <TrustStrip t={t} />

            {/* FOOTER */}

            <Footer locale={locale} bn={bn} t={t} />

        </main>
    );
}