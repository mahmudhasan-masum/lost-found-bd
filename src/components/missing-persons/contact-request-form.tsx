"use client";

import { useState, FormEvent } from "react";
import { MessageCircle, Send, Loader2 } from "lucide-react";

type Props = {
    caseId: string;
    bn: boolean;
};

export default function ContactRequestForm({ caseId, bn }: Props) {
    const [message, setMessage] = useState("");
    const [contactPhone, setContactPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (message.trim().length < 1) {
            setError(bn ? "আপনার বার্তা লিখুন।" : "Please enter your message.");
            return;
        }

        if (!/^01[3-9]\d{8}$/.test(contactPhone.trim())) {
            setError(
                bn
                    ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।"
                    : "Enter a valid Bangladeshi mobile number."
            );
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `/api/missing-persons/${caseId}/contact`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        message: message.trim(),
                        contactPhone: contactPhone.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    setError(
                        bn
                            ? "যোগাযোগের অনুরোধ পাঠাতে আগে Login করুন।"
                            : "Please login before sending a contact request."
                    );
                } else {
                    setError(
                        data.error ||
                        (bn
                            ? "অনুরোধ পাঠানো যায়নি।"
                            : "Could not send your request.")
                    );
                }

                return;
            }

            setSuccess(
                bn
                    ? "আপনার যোগাযোগের অনুরোধ পাঠানো হয়েছে। রিপোর্টদাতা গ্রহণ করলে যোগাযোগ করতে পারবেন।"
                    : "Your contact request has been sent. You can communicate after the reporter accepts it."
            );

            setMessage("");
            setContactPhone("");
        } catch {
            setError(
                bn
                    ? "সার্ভারের সঙ্গে যোগাযোগ করা যায়নি।"
                    : "Could not connect to the server."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <MessageCircle size={22} />
                </div>

                <div>
                    <h3 className="font-bold">
                        {bn ? "নিরাপদ যোগাযোগের অনুরোধ" : "Secure Contact Request"}
                    </h3>

                    <p className="text-xs text-muted-foreground">
                        {bn
                            ? "আপনার ফোন নম্বর রিপোর্টদাতার কাছে অনুরোধের অংশ হিসেবে যাবে।"
                            : "Your phone number will be shared with the reporter as part of this request."}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        {bn ? "আপনার বার্তা" : "Your Message"}
                    </label>

                    <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        maxLength={1000}
                        rows={4}
                        required
                        placeholder={
                            bn
                                ? "আপনার কাছে থাকা তথ্য সংক্ষেপে লিখুন..."
                                : "Briefly explain what information you have..."
                        }
                        className="w-full rounded-xl border border-border bg-background p-4 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                        {bn ? "আপনার মোবাইল নম্বর" : "Your Mobile Number"}
                    </label>

                    <input
                        type="tel"
                        value={contactPhone}
                        onChange={(event) => setContactPhone(event.target.value)}
                        required
                        maxLength={11}
                        placeholder="01XXXXXXXXX"
                        className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                {error && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                        {error}
                    </p>
                )}

                {success && (
                    <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : (
                        <Send size={17} />
                    )}

                    {loading
                        ? bn ? "পাঠানো হচ্ছে..." : "Sending..."
                        : bn ? "যোগাযোগের অনুরোধ পাঠান" : "Send Contact Request"}
                </button>
            </form>
        </div>
    );
}