"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { authClient } from "@/lib/auth-client";
import {
    PackageCheck,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Loader2,
    ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const locale = useLocale();
    const bn = locale === "bn";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const { error: loginError } =
                await authClient.signIn.email({
                    email,
                    password,
                    callbackURL: `/${locale}`,
                });

            if (loginError) {
                setError(
                    loginError.message ||
                    (bn
                        ? "লগইন করা সম্ভব হয়নি।"
                        : "Unable to login. Please try again."),
                );
                return;
            }

            router.push(`/${locale}`);
            router.refresh();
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
            {/* Background */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

            <div className="relative w-full max-w-md">
                {/* Logo */}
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

                {/* Login Card */}
                <div className="rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                            <Lock size={23} />
                        </div>

                        <h2 className="text-2xl font-extrabold">
                            {bn ? "অ্যাকাউন্টে লগইন করুন" : "Welcome Back"}
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {bn
                                ? "আপনার অ্যাকাউন্টে প্রবেশ করতে তথ্য দিন।"
                                : "Enter your credentials to access your account."}
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* Email */}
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

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {bn ? "পাসওয়ার্ড" : "Password"}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-emerald-500">
                                <Lock
                                    size={19}
                                    className="shrink-0 text-emerald-600"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder={
                                        bn
                                            ? "আপনার পাসওয়ার্ড"
                                            : "Enter your password"
                                    }
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="shrink-0 text-muted-foreground transition hover:text-emerald-600"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Forgot Password */}
                        <div className="flex justify-end">
                            <Link
                                href={`/${locale}/forgot-password`}
                                className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
                            >
                                {bn
                                    ? "পাসওয়ার্ড ভুলে গেছেন?"
                                    : "Forgot Password?"}
                            </Link>
                        </div>

                        {/* Error */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                            >
                                {error}
                            </div>
                        )}

                        {/* Submit */}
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
                                        ? "লগইন হচ্ছে..."
                                        : "Signing in..."}
                                </>
                            ) : (
                                <>
                                    {bn ? "লগইন করুন" : "Sign In"}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Register Link */}
                    <div className="mt-7 border-t border-border pt-6 text-center">
                        <p className="text-sm text-muted-foreground">
                            {bn
                                ? "আপনার কি অ্যাকাউন্ট নেই?"
                                : "Don't have an account?"}
                        </p>

                        <Link
                            href={`/${locale}/register`}
                            className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-emerald-600 transition hover:text-emerald-700"
                        >
                            {bn
                                ? "নতুন অ্যাকাউন্ট তৈরি করুন"
                                : "Create an Account"}
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                {/* Security Note */}
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck
                        size={16}
                        className="text-emerald-600"
                    />

                    <span>
                        {bn
                            ? "আপনার তথ্য নিরাপদ রাখাকে আমরা গুরুত্ব দিই।"
                            : "Your account security is important to us."}
                    </span>
                </div>

                <div className="mt-6 text-center">
                    <Link
                        href={`/${locale}`}
                        className="text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
                    >
                        ← {bn ? "হোম পেজে ফিরে যান" : "Back to Home"}
                    </Link>
                </div>
            </div>
        </main>
    );
}