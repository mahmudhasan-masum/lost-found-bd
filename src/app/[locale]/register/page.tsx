"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { authClient } from "@/lib/auth-client";

import {
    PackageCheck,
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Loader2,
    ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const locale = useLocale();
    const bn = locale === "bn";

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        const cleanPhoneNumber = phoneNumber.trim();

        // Bangladesh mobile number validation
        const bangladeshPhoneRegex = /^01[3-9]\d{8}$/;

        if (!bangladeshPhoneRegex.test(cleanPhoneNumber)) {
            setError(
                bn
                    ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন। যেমন: 01712345678"
                    : "Enter a valid Bangladeshi mobile number. Example: 01712345678",
            );
            return;
        }

        if (password.length < 8) {
            setError(
                bn
                    ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
                    : "Password must be at least 8 characters.",
            );
            return;
        }

        if (password !== confirmPassword) {
            setError(
                bn
                    ? "দুটি পাসওয়ার্ড মিলছে না।"
                    : "Passwords do not match.",
            );
            return;
        }

        setLoading(true);

        try {
            const { error: registerError } =
                await authClient.signUp.email({
                    name,
                    email,
                    password,
                    phoneNumber: cleanPhoneNumber,
                    callbackURL: `/${locale}`,
                });

            if (registerError) {
                setError(
                    registerError.message ||
                    (bn
                        ? "অ্যাকাউন্ট তৈরি করা সম্ভব হয়নি।"
                        : "Unable to create your account."),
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
                            <User size={23} />
                        </div>

                        <h2 className="text-2xl font-extrabold">
                            {bn
                                ? "নতুন অ্যাকাউন্ট তৈরি করুন"
                                : "Create Your Account"}
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {bn
                                ? "আমাদের প্ল্যাটফর্মে যুক্ত হতে তথ্য দিন।"
                                : "Join our platform by providing your details."}
                        </p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-5">
                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {bn ? "আপনার নাম" : "Full Name"}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-emerald-500">
                                <User
                                    size={19}
                                    className="shrink-0 text-emerald-600"
                                />

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    autoComplete="name"
                                    required
                                    minLength={2}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={
                                        bn ? "আপনার পূর্ণ নাম" : "Your full name"
                                    }
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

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
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="example@email.com"
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>

                        {/* Bangladesh Phone Number */}
                        <div>
                            <label
                                htmlFor="phoneNumber"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {bn ? "মোবাইল নম্বর" : "Mobile Number"}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-emerald-500">
                                <Phone
                                    size={19}
                                    className="shrink-0 text-emerald-600"
                                />

                                <span className="shrink-0 text-sm font-medium text-muted-foreground">
                                    +880
                                </span>

                                <input
                                    id="phoneNumber"
                                    type="tel"
                                    name="phoneNumber"
                                    autoComplete="tel-national"
                                    inputMode="numeric"
                                    required
                                    maxLength={11}
                                    value={phoneNumber}
                                    onChange={(e) =>
                                        setPhoneNumber(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 11),
                                        )
                                    }
                                    placeholder="01712345678"
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />
                            </div>

                            <p className="mt-2 text-xs text-muted-foreground">
                                {bn
                                    ? "শুধুমাত্র বাংলাদেশের ১১ ডিজিটের মোবাইল নম্বর গ্রহণযোগ্য।"
                                    : "Only 11-digit Bangladeshi mobile numbers are accepted."}
                            </p>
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
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={
                                        bn
                                            ? "কমপক্ষে ৮ অক্ষর"
                                            : "At least 8 characters"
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

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-semibold"
                            >
                                {bn
                                    ? "পাসওয়ার্ড নিশ্চিত করুন"
                                    : "Confirm Password"}
                            </label>

                            <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition focus-within:border-emerald-500">
                                <Lock
                                    size={19}
                                    className="shrink-0 text-emerald-600"
                                />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    autoComplete="new-password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    placeholder={
                                        bn
                                            ? "পাসওয়ার্ড আবার লিখুন"
                                            : "Enter password again"
                                    }
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword,
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="shrink-0 text-muted-foreground transition hover:text-emerald-600"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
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
                                        ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                                        : "Creating Account..."}
                                </>
                            ) : (
                                <>
                                    {bn
                                        ? "অ্যাকাউন্ট তৈরি করুন"
                                        : "Create Account"}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-7 border-t border-border pt-6 text-center">
                        <p className="text-sm text-muted-foreground">
                            {bn
                                ? "আপনার কি ইতিমধ্যে অ্যাকাউন্ট আছে?"
                                : "Already have an account?"}
                        </p>

                        <Link
                            href={`/${locale}/login`}
                            className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-emerald-600 transition hover:text-emerald-700"
                        >
                            {bn ? "লগইন করুন" : "Sign In"}
                            <ArrowRight size={16} />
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