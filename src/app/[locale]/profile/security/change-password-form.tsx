"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

import {
    Eye,
    EyeOff,
    LockKeyhole,
    Loader2,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

type Props = {
    bn: boolean;
};

type PasswordFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    toggleVisibility: () => void;
    placeholder: string;
    disabled: boolean;
};

function PasswordField({
    label,
    value,
    onChange,
    visible,
    toggleVisibility,
    placeholder,
    disabled,
}: PasswordFieldProps) {
    return (
        <div>
            <label className="mb-2 block text-sm font-bold">
                {label}
            </label>

            <div className="relative">
                <input
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete="current-password"
                    disabled={disabled}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                />

                <button
                    type="button"
                    onClick={toggleVisibility}
                    disabled={disabled}
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                    {visible ? (
                        <EyeOff size={18} />
                    ) : (
                        <Eye size={18} />
                    )}
                </button>
            </div>
        </div>
    );
}

export default function ChangePasswordForm({ bn }: Props) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setMessage("");
        setError(false);

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError(true);
            setMessage(
                bn ? "সবগুলো ঘর পূরণ করুন।" : "Please fill in all fields."
            );
            return;
        }

        if (newPassword.length < 8) {
            setError(true);
            setMessage(
                bn
                    ? "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
                    : "New password must be at least 8 characters."
            );
            return;
        }

        if (currentPassword === newPassword) {
            setError(true);
            setMessage(
                bn
                    ? "নতুন পাসওয়ার্ড আগের পাসওয়ার্ডের মতো হতে পারবে না।"
                    : "New password must be different from current password."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setError(true);
            setMessage(
                bn
                    ? "নতুন পাসওয়ার্ড দুটি মিলছে না।"
                    : "New passwords do not match."
            );
            return;
        }

        setLoading(true);

        try {
            const result = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: true,
            });

            if (result.error) {
                throw new Error(
                    result.error.message || "Password change failed."
                );
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setMessage(
                bn
                    ? "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।"
                    : "Password changed successfully."
            );
        } catch (err) {
            setError(true);

            setMessage(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "পাসওয়ার্ড পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।"
                        : "Could not change password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <PasswordField
                label={bn ? "বর্তমান পাসওয়ার্ড" : "Current Password"}
                value={currentPassword}
                onChange={setCurrentPassword}
                visible={showCurrent}
                toggleVisibility={() => setShowCurrent(!showCurrent)}
                placeholder={bn ? "বর্তমান পাসওয়ার্ড লিখুন" : "Enter current password"}
                disabled={loading}
            />

            <PasswordField
                label={bn ? "নতুন পাসওয়ার্ড" : "New Password"}
                value={newPassword}
                onChange={setNewPassword}
                visible={showNew}
                toggleVisibility={() => setShowNew(!showNew)}
                placeholder={bn ? "নতুন পাসওয়ার্ড লিখুন" : "Enter new password"}
                disabled={loading}
            />

            <p className="-mt-3 text-xs text-muted-foreground">
                {bn
                    ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
                    : "Password must contain at least 8 characters."}
            </p>

            <PasswordField
                label={bn ? "নতুন পাসওয়ার্ড নিশ্চিত করুন" : "Confirm New Password"}
                value={confirmPassword}
                onChange={setConfirmPassword}
                visible={showConfirm}
                toggleVisibility={() => setShowConfirm(!showConfirm)}
                placeholder={bn ? "আবার নতুন পাসওয়ার্ড লিখুন" : "Re-enter new password"}
                disabled={loading}
            />

            {message && (
                <div
                    role="status"
                    className={`flex items-start gap-2 rounded-xl p-3 text-sm font-medium ${error
                            ? "bg-red-500/10 text-red-600"
                            : "bg-emerald-500/10 text-emerald-600"
                        }`}
                >
                    {error ? (
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    ) : (
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    )}

                    <span>{message}</span>
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {loading ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        {bn ? "পরিবর্তন হচ্ছে..." : "Changing Password..."}
                    </>
                ) : (
                    <>
                        <LockKeyhole size={18} />
                        {bn ? "পাসওয়ার্ড পরিবর্তন করুন" : "Change Password"}
                    </>
                )}
            </button>
        </form>
    );
}