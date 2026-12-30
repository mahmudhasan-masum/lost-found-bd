import Link from "next/link";
import { Search, Package, ArrowRight } from "lucide-react";

type LostFoundCardsProps = {
    locale: string;
    t: {
        lost: string;
        found: string;
        lostQuestion: string;
        foundQuestion: string;
        lostDescription: string;
        foundDescription: string;
        report: string;
    };
};

export default function LostFoundCards({
    locale,
    t,
}: LostFoundCardsProps) {
    return (
        <section className="container-main pt-5">
            <div className="grid gap-4 md:grid-cols-2">

                {/* LOST CARD */}
                <Link
                    href={`/${locale}/lost/create`}
                    className="group relative flex min-h-[150px] items-center overflow-hidden rounded-2xl border border-orange-100 bg-[#fff0e9] p-5 dark:border-orange-900/30 dark:bg-[#3b241b]"
                >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                        <Search size={27} />
                    </div>

                    <div className="relative z-10 ml-4 max-w-[65%]">
                        <span className="mb-2 inline-block rounded-full bg-orange-500 px-3 py-1 text-[10px] font-bold text-white">
                            {t.lostQuestion}
                        </span>

                        <h3 className="text-xl font-extrabold text-[#27221e] dark:text-white">
                            {t.lost}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-[#4b403a] dark:text-white/70">
                            {t.lostDescription}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#174b32] dark:text-green-300">
                            {t.report} <ArrowRight size={14} />
                        </span>
                    </div>

                    <img
                        src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop"
                        alt="Smartphone"
                        className="absolute bottom-0 right-2 h-[125px] w-[115px] object-contain transition-transform group-hover:scale-105"
                    />
                </Link>

                {/* FOUND CARD */}
                <Link
                    href={`/${locale}/found/create`}
                    className="group relative flex min-h-[150px] items-center overflow-hidden rounded-2xl border border-green-100 bg-[#e8f8ef] p-5 dark:border-green-900/30 dark:bg-[#18392a]"
                >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                        <Package size={26} />
                    </div>

                    <div className="relative z-10 ml-4 max-w-[65%]">
                        <span className="mb-2 inline-block rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-white">
                            {t.foundQuestion}
                        </span>

                        <h3 className="text-xl font-extrabold text-[#173c2b] dark:text-white">
                            {t.found}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-[#40584a] dark:text-white/70">
                            {t.foundDescription}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                            {t.report} <ArrowRight size={14} />
                        </span>
                    </div>

                    <img
                        src="https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&auto=format&fit=crop"
                        alt="Wallet"
                        className="absolute bottom-1 right-2 h-[120px] w-[115px] object-contain transition-transform group-hover:scale-105"
                    />
                </Link>

            </div>
        </section>
    );
}