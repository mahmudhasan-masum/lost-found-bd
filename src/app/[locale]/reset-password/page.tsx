"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import { LockKeyhole, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const params = useParams();

    const locale = params.locale as string;
    const token = searchParams.get("token");
    const error = searchParams.get("error");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage("");

        if (!token) {
            setMessage("Password reset link is invalid or expired.");
            return;
        }

        if (password.length < 8) {
            setMessage("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await authClient.resetPassword({
                newPassword: password,
                token,
            });

            if (error) {
                setMessage(error.message || "Password reset failed.");
                return;
            }

            router.push(`/${locale}/login?reset=success`);
        } catch {
            setMessage("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-xl">

                <div className="mb-6 flex justify-center">
                    <div className="rounded-2xl bg-emerald-500/10 p-4 text-emerald-600">
                        <LockKeyhole size={32} />
                    </div>
                </div>

                <h1 className="text-center text-2xl font-bold text-foreground">
                    Reset Password
                </h1>

                <p className="mt-2 text-center text-sm text-muted-foreground">
                    Create a new password for your account.
                </p>

                {(!token || error) ? (
                    <div className="mt-6 rounded-xl bg-red-500/10 p-4 text-center text-sm text-red-600">
                        This password reset link is invalid or expired.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-7 space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                New Password
                            </label>

                            <input
                                type="password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Confirm Password
                            </label>

                            <input
                                type="password"
                                required
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-emerald-500"
                            />
                        </div>

                        {message && (
                            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600">
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Resetting...
                                </>
                            ) : (
                                "Reset Password"
                            )}
                        </button>

                    </form>
                )}

                <div className="mt-6 text-center">
                    <Link
                        href={`/${locale}/login`}
                        className="text-sm font-medium text-emerald-600 hover:underline"
                    >
                        Back to Login
                    </Link>
                </div>

            </div>
        </main>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    Loading...
                </div>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}