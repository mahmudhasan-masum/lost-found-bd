"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
    PackageCheck,
    Mail,
    ArrowLeft,
    ArrowRight,
    Loader2,
    ShieldCheck,
    CheckCircle2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
    const locale = useLocale();
    const bn = locale === "bn";

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            const { error: resetError } =
                await authClient.requestPasswordReset({
                    email,
                    redirectTo: `/${locale}/reset-password`,
                });

            if (resetError) {
                setError(
                    resetError.message ||
                    (bn
                        ? "রিকোয়েস্ট পাঠানো সম্ভব হয়নি।"
                        : "Unable to send the request."),
                );
                return;
            }

            setSuccess(true);
        } catch {
            setError(
                bn
                    ? "সার্ভারের সঙ্গে যোগাযোগ করা যাচ্ছে না।"
                    : "Unable to connect to the server.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground">
            <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

            <div className="relative w-full max-w-md">
                <Link
                    href={`/${locale}`}
                    className="mb-8 flex flex-col items-center"
                >
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
                        <PackageCheck size={34} />
                    </div>

                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
                        Lost & Found{" "}
                        <span className="text-emerald-600">BD</span>
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {bn
                            ? "বাংলাদেশের সহযোগিতামূলক প্ল্যাটফর্ম"
                            : "Bangladesh Community Platform"}
                    </p>
                </Link>

                <div className="rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                            <Mail size={23} />
                        </div>

                        <h2 className="text-2xl font-extrabold">
                            {bn
                                ? "পাসওয়ার্ড ভুলে গেছেন?"
                                : "Forgot Password?"}
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {bn
                                ? "আপনার অ্যাকাউন্টের ইমেইল ঠিকানা দিন। পাসওয়ার্ড রিসেট করার নির্দেশনা পাঠানো হবে।"
                                : "Enter your account email address. We will send instructions to reset your password."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {bn ? "ইমেইল ঠিকানা" : "Email Address"}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-emerald-500">
                                <Mail
                                    size={19}
                                    className="shrink-0 text-emerald-600"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="example@email.com"
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                            >
                                {error}
                            </div>
                        )}

                        {success && (
                            <div
                                role="status"
                                className="flex gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400"
                            >
                                <CheckCircle2
                                    size={20}
                                    className="shrink-0"
                                />

                                <p>
                                    {bn
                                        ? "রিকোয়েস্ট গ্রহণ করা হয়েছে। আপনার ইমেইল চেক করুন।"
                                        : "Request received. Please check your email."}
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        size={19}
                                        className="animate-spin"
                                    />
                                    {bn
                                        ? "রিকোয়েস্ট পাঠানো হচ্ছে..."
                                        : "Sending Request..."}
                                </>
                            ) : (
                                <>
                                    {bn
                                        ? "রিসেট লিংক পাঠান"
                                        : "Send Reset Link"}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-7 border-t border-border pt-6 text-center">
                        <Link
                            href={`/${locale}/login`}
                            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 transition hover:text-emerald-700"
                        >
                            <ArrowLeft size={16} />
                            {bn ? "লগইন পেজে ফিরে যান" : "Back to Login"}
                        </Link>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck
                        size={16}
                        className="text-emerald-600"
                    />

                    <span>
                        {bn
                            ? "আপনার অ্যাকাউন্টের নিরাপত্তা আমাদের কাছে গুরুত্বপূর্ণ।"
                            : "Your account security matters to us."}
                    </span>
                </div>
            </div>
        </main>
    );
}