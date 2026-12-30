"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Save, ShieldCheck } from "lucide-react";

type ReportStatus = "ACTIVE" | "RESOLVED" | "CLOSED";

type Props = {
    reportId: string;
    currentStatus: ReportStatus;
    bn: boolean;
};

export default function ReportStatusManager({
    reportId,
    currentStatus,
    bn,
}: Props) {
    const router = useRouter();

    const [status, setStatus] =
        useState<ReportStatus>(currentStatus);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    const labels = {
        title: bn ? "রিপোর্টের অবস্থা পরিবর্তন" : "Manage Report Status",
        active: bn ? "সক্রিয় — এখনো খোঁজা হচ্ছে" : "Active — Still Searching",
        resolved: bn ? "সমাধান হয়েছে — জিনিস পাওয়া গেছে" : "Resolved — Item Found",
        closed: bn ? "বন্ধ — রিপোর্ট বন্ধ করা হয়েছে" : "Closed — Report Closed",
        save: bn ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes",
        saving: bn ? "সংরক্ষণ হচ্ছে..." : "Saving...",
        success: bn ? "Status সফলভাবে পরিবর্তন হয়েছে।" : "Status updated successfully.",
        failed: bn ? "Status পরিবর্তন করা যায়নি।" : "Could not update status.",
        note: bn
            ? "শুধু রিপোর্টের মালিক এই পরিবর্তন করতে পারবেন।"
            : "Only the report owner can change this status.",
    };

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (status === currentStatus) {
            return;
        }

        setLoading(true);
        setMessage("");
        setError(false);

        try {
            const response = await fetch(
                `/api/reports/${reportId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || labels.failed);
            }

            setMessage(labels.success);
            router.refresh();

        } catch (err) {
            setError(true);
            setMessage(
                err instanceof Error ? err.message : labels.failed,
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-2xl border border-primary/20 bg-card p-5">

            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck size={22} />
                </div>

                <div>
                    <h2 className="font-extrabold">
                        {labels.title}
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {labels.note}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">

                <div>
                    <label
                        htmlFor="report-status"
                        className="mb-2 block text-sm font-bold"
                    >
                        {bn ? "নতুন Status নির্বাচন করুন" : "Select New Status"}
                    </label>

                    <select
                        id="report-status"
                        value={status}
                        onChange={(event) =>
                            setStatus(event.target.value as ReportStatus)
                        }
                        disabled={loading}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                    >
                        <option value="ACTIVE">
                            {labels.active}
                        </option>

                        <option value="RESOLVED">
                            {labels.resolved}
                        </option>

                        <option value="CLOSED">
                            {labels.closed}
                        </option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading || status === currentStatus}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <RefreshCw size={17} className="animate-spin" />
                    ) : (
                        <Save size={17} />
                    )}

                    {loading ? labels.saving : labels.save}
                </button>

                {message && (
                    <p
                        role="status"
                        className={`rounded-lg p-3 text-xs ${error
                                ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                            }`}
                    >
                        {message}
                    </p>
                )}

            </form>
        </div>
    );
}