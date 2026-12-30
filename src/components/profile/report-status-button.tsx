"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    CheckCircle2,
    Lock,
    RotateCcw,
    Loader2,
} from "lucide-react";

type ReportStatus = "ACTIVE" | "RESOLVED" | "CLOSED";

type Props = {
    reportId: string;
    status: ReportStatus;
    bn: boolean;
};

export default function ReportStatusButton({
    reportId,
    status,
    bn,
}: Props) {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function updateStatus(newStatus: ReportStatus) {
        const messages = {
            RESOLVED: bn
                ? "আপনি কি নিশ্চিত যে রিপোর্টটি সমাধান হয়েছে?"
                : "Are you sure this report has been resolved?",

            CLOSED: bn
                ? "আপনি কি নিশ্চিত যে রিপোর্টটি বন্ধ করতে চান?"
                : "Are you sure you want to close this report?",

            ACTIVE: bn
                ? "আপনি কি রিপোর্টটি আবার চালু করতে চান?"
                : "Do you want to reopen this report?",
        };

        const confirmed = window.confirm(messages[newStatus]);

        if (!confirmed) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `/api/reports/${encodeURIComponent(reportId)}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    (bn
                        ? "Status পরিবর্তন করা যায়নি।"
                        : "Could not update status.")
                );
            }

            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "কিছু একটা সমস্যা হয়েছে।"
                        : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">

                {status === "ACTIVE" && (
                    <>
                        <button
                            type="button"
                            onClick={() => updateStatus("RESOLVED")}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <CheckCircle2 className="h-4 w-4" />
                            )}

                            {bn ? "সমাধান হয়েছে" : "Resolved"}
                        </button>

                        <button
                            type="button"
                            onClick={() => updateStatus("CLOSED")}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
                        >
                            <Lock className="h-4 w-4" />

                            {bn ? "রিপোর্ট বন্ধ করুন" : "Close Report"}
                        </button>
                    </>
                )}

                {(status === "RESOLVED" || status === "CLOSED") && (
                    <button
                        type="button"
                        onClick={() => updateStatus("ACTIVE")}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <RotateCcw className="h-4 w-4" />
                        )}

                        {bn ? "আবার চালু করুন" : "Reopen Report"}
                    </button>
                )}

            </div>

            {error && (
                <p
                    role="alert"
                    className="text-xs font-medium text-red-600 dark:text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}