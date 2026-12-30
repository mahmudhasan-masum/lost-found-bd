import Link from "next/link";
import { HeartHandshake } from "lucide-react";

import ThemeToggle from "@/components/theme-toggle";

type FooterProps = {
    locale: string;
    bn: boolean;
    t: {
        heroDescription: string;
        home: string;
        lost: string;
        found: string;
        missing: string;
        how: string;
        contact: string;
        quickLinks: string;
        help: string;
        important: string;
        privacy: string;
        terms: string;
        communityGuidelines: string;
        copyright: string;
    };
};

export default function Footer({ locale, bn, t }: FooterProps) {
    return (
        <footer className="bg-[#064b2e] text-white">
            <div className="container-main grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">

                {/* BRAND */}
                <div className="lg:col-span-2">
                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary">
                            <HeartHandshake size={26} />
                        </div>

                        <div>
                            <h2 className="text-lg font-extrabold">
                                Lost & Found BD
                            </h2>

                            <p className="text-[10px] text-white/70">
                                Find · Help · Reunite
                            </p>
                        </div>
                    </Link>

                    <p className="mt-5 max-w-sm text-xs leading-6 text-white/75">
                        {t.heroDescription}
                    </p>

                    <div className="mt-5 flex gap-3">
                        <a
                            href="#"
                            aria-label="Facebook"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-bold hover:bg-white/20"
                        >
                            f
                        </a>

                        <a
                            href="#"
                            aria-label="Instagram"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl font-bold hover:bg-white/20"
                        >
                            ◎
                        </a>

                        <a
                            href="#"
                            aria-label="YouTube"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-base font-bold hover:bg-white/20"
                        >
                            ▶
                        </a>
                    </div>
                </div>

                {/* QUICK LINKS */}
                <div>
                    <h3 className="text-sm font-extrabold">
                        {t.quickLinks}
                    </h3>

                    <div className="mt-5 flex flex-col gap-3 text-xs text-white/75">
                        <Link href={`/${locale}`}>
                            {t.home}
                        </Link>

                        <Link href={`/${locale}/lost`}>
                            {t.lost}
                        </Link>

                        <Link href={`/${locale}/found`}>
                            {t.found}
                        </Link>

                        <Link href={`/${locale}/missing-persons`}>
                            {t.missing}
                        </Link>
                    </div>
                </div>

                {/* HELP */}
                <div>
                    <h3 className="text-sm font-extrabold">
                        {t.help}
                    </h3>

                    <div className="mt-5 flex flex-col gap-3 text-xs text-white/75">
                        <Link href={`/${locale}/how-it-works`}>
                            {t.how}
                        </Link>

                        <Link href={`/${locale}/faq`}>
                            {bn ? "সাধারণ প্রশ্ন" : "FAQ"}
                        </Link>

                        <Link href={`/${locale}/contact`}>
                            {t.contact}
                        </Link>

                        <Link href={`/${locale}/safety`}>
                            {bn ? "নিরাপত্তা নির্দেশিকা" : "Safety Guidelines"}
                        </Link>
                    </div>
                </div>

                {/* IMPORTANT */}
                <div>
                    <h3 className="text-sm font-extrabold">
                        {t.important}
                    </h3>

                    <div className="mt-5 flex flex-col gap-3 text-xs text-white/75">
                        <Link href={`/${locale}/privacy`}>
                            {t.privacy}
                        </Link>

                        <Link href={`/${locale}/terms`}>
                            {t.terms}
                        </Link>

                        <Link href={`/${locale}/community-guidelines`}>
                            {t.communityGuidelines}
                        </Link>
                    </div>
                </div>
            </div>

            {/* COPYRIGHT */}
            <div className="border-t border-white/15">
                <div className="container-main flex flex-col justify-between gap-3 py-5 text-[10px] text-white/70 sm:flex-row">
                    <p>
                        © 2026 Lost & Found BD. {t.copyright}
                    </p>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />

                        <p>
                            {bn
                                ? "মানবতার পাশে, মানুষের প্রয়োজনে"
                                : "Together for a caring community"}{" "}
                            ♥
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}