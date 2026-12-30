"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";

type Props = {
    reportId: string;
    bn: boolean;
};

export default function ReportDeleteButton({
    reportId,
    bn,
}: Props) {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleDelete() {
        const confirmed = window.confirm(
            bn
                ? "আপনি কি নিশ্চিত যে এই রিপোর্টটি Delete করতে চান? এটি আর ফিরিয়ে আনা যাবে না।"
                : "Are you sure you want to delete this report? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/reports/${reportId}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    "রিপোর্ট Delete করা যায়নি।"
                );
            }

            router.refresh();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
            >
                {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                ) : (
                    <Trash2 size={16} />
                )}

                {loading
                    ? bn ? "মুছে যাচ্ছে..." : "Deleting..."
                    : bn ? "Delete" : "Delete"}
            </button>

            {error && (
                <p className="mt-2 text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}