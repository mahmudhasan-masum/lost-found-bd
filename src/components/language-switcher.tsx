"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSwitcher() {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    function handleChange(newLocale: string) {
        router.replace(pathname, { locale: newLocale });
    }

    return (
        <select
            value={locale}
            onChange={(event) => handleChange(event.target.value)}
            aria-label="Select language"
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none"
        >
            <option value="bn">বাংলা</option>
            <option value="en">English</option>
        </select>
    );
}