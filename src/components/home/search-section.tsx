import {
    Search,
    MapPin,
    CalendarDays,
    ChevronDown,
} from "lucide-react";

type SearchSectionProps = {
    locale: string;
    t: {
        searchPlaceholder: string;
        allDistricts: string;
        allDates: string;
        search: string;
    };
};

export default function SearchSection({
    locale,
    t,
}: SearchSectionProps) {
    const bn = locale === "bn";

    return (
        <section className="relative z-10 -mt-1 px-4">
            <form
                action={`/${locale}/search`}
                method="GET"
                className="mx-auto flex max-w-5xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg md:flex-row md:items-center"
            >
                {/* SEARCH TYPE */}
                <label className="flex h-11 items-center gap-2 px-3 text-sm">
                    <select
                        name="type"
                        defaultValue="ALL"
                        className="w-full bg-transparent font-medium text-foreground outline-none"
                    >
                        <option value="ALL">
                            {bn ? "সব রিপোর্ট" : "All Reports"}
                        </option>

                        <option value="LOST">
                            {bn ? "হারানো (Lost)" : "Lost"}
                        </option>

                        <option value="FOUND">
                            {bn ? "পাওয়া (Found)" : "Found"}
                        </option>
                    </select>

                    <ChevronDown size={14} />
                </label>

                <div className="hidden h-8 w-px bg-border md:block" />

                {/* SEARCH INPUT */}
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                    <Search
                        className="shrink-0 text-primary"
                        size={23}
                    />

                    <input
                        name="q"
                        placeholder={t.searchPlaceholder}
                        className="h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                </div>

                <div className="hidden h-8 w-px bg-border md:block" />

                {/* DISTRICT */}
                <label className="flex h-11 items-center gap-2 px-3 text-sm text-muted-foreground">
                    <MapPin
                        size={20}
                        className="shrink-0 text-primary"
                    />

                    <input
                        name="district"
                        placeholder={t.allDistricts}
                        className="w-full min-w-0 bg-transparent outline-none md:max-w-[130px]"
                    />
                </label>

                <div className="hidden h-8 w-px bg-border md:block" />

                {/* DATE */}
                <label className="flex h-11 items-center gap-2 px-3 text-sm text-muted-foreground">
                    <CalendarDays
                        size={19}
                        className="shrink-0 text-primary"
                    />

                    <select
                        name="date"
                        defaultValue=""
                        className="max-w-[110px] bg-transparent outline-none"
                    >
                        <option value="">
                            {t.allDates}
                        </option>

                        <option value="today">
                            {bn ? "আজ" : "Today"}
                        </option>

                        <option value="week">
                            {bn ? "এই সপ্তাহ" : "This Week"}
                        </option>

                        <option value="month">
                            {bn ? "এই মাস" : "This Month"}
                        </option>
                    </select>

                    <ChevronDown size={14} />
                </label>

                {/* SUBMIT */}
                <button
                    type="submit"
                    className="h-11 rounded-xl bg-primary px-10 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                >
                    {t.search}
                </button>
            </form>
        </section>
    );
}