import {
    CheckCircle2,
    CircleDot,
    Lock,
    ShieldCheck,
} from "lucide-react";

type ReportStatus = "ACTIVE" | "RESOLVED" | "CLOSED";

type Props = {
    status: ReportStatus;
    bn: boolean;
};

export default function ReportStatusOverview({
    status,
    bn,
}: Props) {
    const config = {
        ACTIVE: {
            title: bn ? "রিপোর্টটি চালু আছে" : "Report is Active",
            description: bn
                ? "এই রিপোর্টটি বর্তমানে সবার জন্য দৃশ্যমান।"
                : "This report is currently visible to everyone.",
            icon: CircleDot,
            color: "emerald",
        },

        RESOLVED: {
            title: bn ? "সমস্যার সমাধান হয়েছে" : "Issue Resolved",
            description: bn
                ? "এই রিপোর্টের বিষয়টি সমাধান করা হয়েছে।"
                : "This report has been successfully resolved.",
            icon: CheckCircle2,
            color: "blue",
        },

        CLOSED: {
            title: bn ? "রিপোর্টটি বন্ধ" : "Report Closed",
            description: bn
                ? "এই রিপোর্টটি বর্তমানে বন্ধ রাখা হয়েছে।"
                : "This report is currently closed.",
            icon: Lock,
            color: "gray",
        },
    } as const;

    const current = config[status];
    const Icon = current.icon;

    const styles: Record<"emerald" | "blue" | "gray", string> = {
        emerald:
            "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400",

        blue:
            "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400",

        gray:
            "border-gray-200 bg-gray-50 text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-300",
    };

    return (
        <div
            className={`rounded-2xl border p-5 ${styles[current.color]}`}
        >
            <div className="flex items-start gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/80 dark:bg-black/20">
                    <Icon size={25} />
                </div>

                <div className="min-w-0 flex-1">

                    <div className="mb-1 flex items-center gap-2">
                        <ShieldCheck size={16} />

                        <span className="text-xs font-bold uppercase tracking-wider">
                            {bn
                                ? "রিপোর্টের বর্তমান অবস্থা"
                                : "CURRENT STATUS"}
                        </span>
                    </div>

                    <h3 className="text-lg font-extrabold">
                        {current.title}
                    </h3>

                    <p className="mt-1 text-sm opacity-80">
                        {current.description}
                    </p>

                </div>
            </div>
        </div>
    );
}