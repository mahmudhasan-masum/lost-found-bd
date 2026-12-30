import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

const memorialImage =
    "https://commons.wikimedia.org/wiki/Special:FilePath/National%20Martyrs%27%20Memorial.jpg";

type HeroSectionProps = {
    locale: string;
    t: {
        heroBadge: string;
        hero1: string;
        hero2: string;
        hero3: string;
        heroDescription: string;
        report: string;
        browse: string;
    };
};

export default function HeroSection({ locale, t }: HeroSectionProps) {
    return (
        <section className="relative isolate flex min-h-[350px] w-full items-center overflow-hidden bg-[#eaf8f0] dark:bg-[#102b20] sm:min-h-[390px]">

            {/* BACKGROUND IMAGE */}
            <div
                className="absolute inset-0 -z-20 bg-cover bg-center"
                style={{
                    backgroundImage: `url("${memorialImage}")`,
                }}
            />

            {/* OVERLAY */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#effbf4] via-[#effbf4]/90 to-[#effbf4]/10 dark:from-[#102b20] dark:via-[#102b20]/85 dark:to-[#102b20]/20" />

            <div className="container-main relative flex w-full items-center py-12">
                <div className="max-w-[530px]">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/70 px-4 py-2 text-xs font-bold text-primary dark:bg-black/20">
                        <span className="text-base">🇧🇩</span>
                        {t.heroBadge}
                    </div>

                    <h2 className="text-4xl font-black leading-[1.2] tracking-tight text-[#103d2b] dark:text-white sm:text-5xl lg:text-[54px]">
                        {t.hero1}
                        <br />
                        {t.hero2}
                        <br />
                        <span className="text-primary">{t.hero3}</span>
                    </h2>

                    <p className="mt-4 max-w-[460px] text-sm font-medium leading-6 text-[#263e32] dark:text-white/75 sm:text-base">
                        {t.heroDescription}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">

                        <Link
                            href={`/${locale}/lost/create`}
                            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/90"
                        >
                            <Search size={17} />
                            {t.report}
                            <ArrowRight size={16} />
                        </Link>

                        <Link
                            href={`/${locale}/reports`}
                            className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-white/80 px-6 py-3 text-sm font-bold text-primary hover:bg-white dark:bg-black/20"
                        >
                            {t.browse}
                            <ArrowRight size={16} />
                        </Link>

                    </div>
                </div>
            </div>
        </section>
    );
}