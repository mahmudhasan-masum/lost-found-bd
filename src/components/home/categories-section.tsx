import Link from "next/link";
import {
    ArrowRight,
    Smartphone,
    Wallet,
    FileText,
    KeyRound,
    Watch,
    ShoppingBag,
} from "lucide-react";

type CategoriesSectionProps = {
    locale: string;
    bn: boolean;
    t: {
        categories: string;
        categoryTitle: string;
        categoryDescription: string;
        allCategories: string;
    };
};

const categories = [
    {
        name: "ইলেকট্রনিক্স",
        en: "Electronics",
        value: "Electronics",
        sub: "মোবাইল, ল্যাপটপ",
        icon: Smartphone,
    },
    {
        name: "মানিব্যাগ",
        en: "Wallet",
        value: "Wallet",
        sub: "টাকা ও কার্ড",
        icon: Wallet,
    },
    {
        name: "ডকুমেন্ট",
        en: "Documents",
        value: "Documents",
        sub: "NID, সার্টিফিকেট",
        icon: FileText,
    },
    {
        name: "চাবি",
        en: "Keys",
        value: "Keys",
        sub: "বিভিন্ন চাবি",
        icon: KeyRound,
    },
    {
        name: "ঘড়ি ও অলংকার",
        en: "Accessories",
        value: "Jewelry",
        sub: "ঘড়ি, আংটি",
        icon: Watch,
    },
    {
        name: "ব্যাগ",
        en: "Bags",
        value: "Bag",
        sub: "ব্যাগ ও লাগেজ",
        icon: ShoppingBag,
    },
];

export default function CategoriesSection({
    locale,
    bn,
    t,
}: CategoriesSectionProps) {
    return (
        <section className="container-main pt-7">
            <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-bold text-primary">
                        {t.categories}
                    </p>

                    <h2 className="mt-1 text-2xl font-extrabold">
                        {t.categoryTitle}
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {t.categoryDescription}
                    </p>
                </div>

                <Link
                    href={`/${locale}/lost`}
                    className="hidden items-center gap-2 rounded-full border border-primary/30 px-4 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white sm:flex"
                >
                    {t.allCategories}
                    <ArrowRight size={15} />
                </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => {
                    const Icon = category.icon;

                    const href = `/${locale}/lost?category=${encodeURIComponent(
                        category.value
                    )}`;

                    return (
                        <Link
                            key={category.value}
                            href={href}
                            className="group flex min-h-[105px] flex-col items-center justify-center rounded-xl border border-border bg-card p-3 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:bg-primary/5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <Icon
                                size={27}
                                className="mb-2 text-primary transition-transform group-hover:scale-110"
                            />

                            <h3 className="text-sm font-bold">
                                {bn ? category.name : category.en}
                            </h3>

                            <p className="mt-1 text-[10px] text-muted-foreground">
                                {category.sub}
                            </p>
                        </Link>
                    );
                })}
            </div>

            <Link
                href={`/${locale}/lost`}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-4 py-3 text-xs font-bold text-primary transition hover:bg-primary hover:text-white sm:hidden"
            >
                {t.allCategories}
                <ArrowRight size={15} />
            </Link>
        </section>
    );
}