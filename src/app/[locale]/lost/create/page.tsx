"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
    ArrowLeft,
    ImagePlus,
    MapPin,
    CalendarDays,
    PackageSearch,
    X,
    Upload,
    Loader2,
    Gift,
    Banknote,
    ShieldCheck,
    MessageCircle,
    Phone,
} from "lucide-react";

const categories = [
    "Mobile Phone",
    "Wallet",
    "Documents",
    "Bag",
    "Keys",
    "Electronics",
    "Jewelry",
    "Clothing",
    "Pet",
    "Other",
];

type RewardType = "CASH" | "GIFT" | "OTHER";

export default function CreateLostReportPage() {
    const locale = useLocale();
    const bn = locale === "bn";

    const [images, setImages] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [hasReward, setHasReward] = useState(false);
    const [rewardType, setRewardType] = useState<RewardType>("CASH");
    const [rewardAmount, setRewardAmount] = useState("");
    const [rewardDescription, setRewardDescription] = useState("");
    const [rewardTerms, setRewardTerms] = useState("");

    // Report Contact Number
    const [contactNumber, setContactNumber] = useState("");

    // WhatsApp Information
    const [whatsappNumber, setWhatsappNumber] = useState("");
    const [whatsappEnabled, setWhatsappEnabled] = useState(false);

    const [form, setForm] = useState({
        title: "",
        category: "",
        description: "",
        incidentDate: "",
        division: "",
        district: "",
        upazila: "",
        union: "",
        village: "",
        ward: "",
        address: "",
    });

    function updateField(
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    }

    function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files || []);

        if (images.length + selected.length > 5) {
            setError(
                bn
                    ? "সর্বোচ্চ ৫টি ছবি দেওয়া যাবে।"
                    : "You can upload a maximum of 5 images."
            );
            e.target.value = "";
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        for (const file of selected) {
            if (!allowedTypes.includes(file.type)) {
                setError(
                    bn
                        ? "শুধু JPG, PNG এবং WebP ছবি দেওয়া যাবে।"
                        : "Only JPG, PNG and WebP images are allowed."
                );
                e.target.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError(
                    bn
                        ? "প্রতিটি ছবির সাইজ ৫ MB-এর কম হতে হবে।"
                        : "Each image must be smaller than 5 MB."
                );
                e.target.value = "";
                return;
            }
        }

        setError("");
        setImages((prev) => [...prev, ...selected]);
        e.target.value = "";
    }

    function removeImage(index: number) {
        setImages((prev) => prev.filter((_, i) => i !== index));
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        // Image Validation
        if (images.length === 0) {
            setError(
                bn
                    ? "কমপক্ষে একটি ছবি যুক্ত করুন।"
                    : "Please upload at least one image."
            );
            return;
        }

        // Contact Number Validation
        const normalizedContact = contactNumber.replace(
            /[\s()-]/g,
            ""
        );

        if (
            contactNumber.length > 20 ||
            !/^\+?\d{10,15}$/.test(normalizedContact)
        ) {
            setError(
                bn
                    ? "সঠিক Contact Number দিন।"
                    : "Please enter a valid contact number."
            );
            return;
        }

        // WhatsApp Number Validation
        const normalizedWhatsApp = whatsappNumber.replace(
            /[\s()-]/g,
            ""
        );

        if (
            whatsappNumber.length > 20 ||
            (
                whatsappNumber &&
                !/^\+?\d{10,15}$/.test(normalizedWhatsApp)
            )
        ) {
            setError(
                bn
                    ? "সঠিক WhatsApp নম্বর দিন।"
                    : "Please enter a valid WhatsApp number."
            );
            return;
        }

        if (whatsappEnabled && !normalizedWhatsApp) {
            setError(
                bn
                    ? "WhatsApp চালু করতে নম্বর দিন।"
                    : "Enter your WhatsApp number to enable WhatsApp contact."
            );
            return;
        }

        // Reward Validation
        if (hasReward) {
            if (rewardType === "CASH") {
                const amount = Number(rewardAmount);

                if (
                    !Number.isInteger(amount) ||
                    amount < 1 ||
                    amount > 50000
                ) {
                    setError(
                        bn
                            ? "পুরস্কারের পরিমাণ ১ থেকে ৫০,০০০ টাকার মধ্যে হতে হবে।"
                            : "Cash reward must be between 1 and 50,000 BDT."
                    );
                    return;
                }
            }

            if (
                (rewardType === "GIFT" || rewardType === "OTHER") &&
                !rewardDescription.trim()
            ) {
                setError(
                    bn
                        ? "পুরস্কারের বিবরণ লিখুন।"
                        : "Please enter the reward description."
                );
                return;
            }
        }

        setLoading(true);

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            formData.append("type", "LOST");

            // Report Contact Number
            formData.append(
                "contactNumber",
                normalizedContact
            );

            // WhatsApp Information
            formData.append(
                "whatsappNumber",
                normalizedWhatsApp
            );

            formData.append(
                "whatsappEnabled",
                String(whatsappEnabled)
            );

            // Reward Information
            formData.append("hasReward", String(hasReward));

            if (hasReward) {
                formData.append("rewardType", rewardType);

                formData.append(
                    "rewardAmount",
                    rewardType === "CASH" ? rewardAmount : ""
                );

                formData.append(
                    "rewardDescription",
                    rewardDescription.trim()
                );

                formData.append(
                    "rewardTerms",
                    rewardTerms.trim()
                );
            }

            // Images
            images.forEach((image) => {
                formData.append("images", image);
            });

            const response = await fetch("/api/reports", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    (bn
                        ? "রিপোর্ট জমা দেওয়া যায়নি।"
                        : "Failed to submit report.")
                );
            }

            window.location.href = `/${locale}/reports/${result.report.id}`;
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

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

    const labelClass =
        "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";

    return (
        <main className="min-h-screen bg-gray-50 py-10 dark:bg-gray-950">
            <div className="mx-auto max-w-4xl px-4 sm:px-6">

                {/* Back Button */}
                <Link
                    href={`/${locale}/lost`}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800 dark:text-green-400"
                >
                    <ArrowLeft size={18} />
                    {bn
                        ? "হারানো জিনিসের তালিকায় ফিরে যান"
                        : "Back to Lost Items"}
                </Link>

                {/* Page Heading */}
                <div className="mb-8">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                        <PackageSearch size={28} />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {bn
                            ? "হারানো জিনিসের রিপোর্ট"
                            : "Create Lost Report"}
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {bn
                            ? "আপনার হারানো জিনিস সম্পর্কে বিস্তারিত তথ্য দিন।"
                            : "Provide details about the item you lost."}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-7 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8 dark:border-gray-800 dark:bg-gray-900"
                >
                    {/* Basic Information */}
                    <section>
                        <h2 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                            {bn ? "জিনিসের তথ্য" : "Item Information"}
                        </h2>

                        <div className="space-y-5">
                            <div>
                                <label className={labelClass}>
                                    {bn ? "জিনিসের নাম *" : "Item Name *"}
                                </label>

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={updateField}
                                    required
                                    maxLength={120}
                                    placeholder={
                                        bn
                                            ? "যেমন: Samsung মোবাইল ফোন"
                                            : "Example: Samsung Mobile Phone"
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    {bn ? "ক্যাটাগরি *" : "Category *"}
                                </label>

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={updateField}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">
                                        {bn
                                            ? "ক্যাটাগরি নির্বাচন করুন"
                                            : "Select Category"}
                                    </option>

                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    {bn
                                        ? "বিস্তারিত বর্ণনা *"
                                        : "Description *"}
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={updateField}
                                    required
                                    minLength={10}
                                    maxLength={5000}
                                    rows={5}
                                    placeholder={
                                        bn
                                            ? "জিনিসটির রং, ব্র্যান্ড, বৈশিষ্ট্য এবং অন্যান্য তথ্য লিখুন..."
                                            : "Describe the item's color, brand, features and other details..."
                                    }
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Contact Number */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900 dark:bg-blue-950/20">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
                                    <Phone size={23} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        {bn
                                            ? "যোগাযোগের নম্বর"
                                            : "Contact Number"}
                                    </h2>

                                    <p className="mt-1 text-xs leading-5 text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "এই রিপোর্টের জন্য যে নম্বরে আপনার সঙ্গে যোগাযোগ করা যাবে সেটি লিখুন।"
                                            : "Enter the phone number people can use to contact you about this report."}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <label className={labelClass}>
                                    {bn
                                        ? "Contact Number *"
                                        : "Contact Number *"}
                                </label>

                                <input
                                    type="tel"
                                    value={contactNumber}
                                    onChange={(e) =>
                                        setContactNumber(e.target.value)
                                    }
                                    required
                                    maxLength={20}
                                    placeholder="+8801XXXXXXXXX"
                                    className={inputClass}
                                />

                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {bn
                                        ? "প্রতিটি রিপোর্টে আলাদা Contact Number দিতে পারবেন।"
                                        : "You can use a different contact number for each report."}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* WhatsApp Contact */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/20">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                                    <MessageCircle size={23} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        {bn
                                            ? "WhatsApp যোগাযোগ"
                                            : "WhatsApp Contact"}
                                    </h2>

                                    <p className="mt-1 text-xs leading-5 text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "আপনার সঙ্গে WhatsApp-এর মাধ্যমে যোগাযোগ করার সুযোগ দিন।"
                                            : "Allow people to contact you through WhatsApp."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={whatsappEnabled}
                                    onClick={() => {
                                        setWhatsappEnabled((prev) => !prev);
                                        setError("");
                                    }}
                                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${whatsappEnabled
                                            ? "bg-green-600"
                                            : "bg-gray-300 dark:bg-gray-700"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${whatsappEnabled
                                                ? "left-6"
                                                : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            <div className="mt-5">
                                <label className={labelClass}>
                                    {bn
                                        ? "WhatsApp নম্বর"
                                        : "WhatsApp Number"}
                                </label>

                                <input
                                    type="tel"
                                    value={whatsappNumber}
                                    onChange={(e) =>
                                        setWhatsappNumber(e.target.value)
                                    }
                                    maxLength={20}
                                    placeholder="+8801XXXXXXXXX"
                                    className={inputClass}
                                />

                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {bn
                                        ? "বাংলাদেশের নম্বর হলে +880 দিয়ে লিখতে পারেন।"
                                        : "For a Bangladesh number, you can use +880."}
                                </p>
                            </div>

                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5 text-gray-600 dark:bg-gray-900/70 dark:text-gray-400">
                                <ShieldCheck
                                    size={17}
                                    className="mt-0.5 shrink-0 text-green-600"
                                />

                                <p>
                                    {bn
                                        ? "WhatsApp চালু করলে আপনার নম্বর আপনার সব রিপোর্টের Details পেজে দেখা যাবে। চালু না করলে নম্বর প্রকাশ করা হবে না।"
                                        : "When enabled, your WhatsApp number will appear on the Details page of all your reports. When disabled, your number will not be displayed."}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Reward Information */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/20">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                                    <Gift size={23} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        {bn
                                            ? "পুরস্কার দিতে চান?"
                                            : "Offer a Reward?"}
                                    </h2>

                                    <p className="mt-1 text-xs leading-5 text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "আপনার হারানো জিনিসটি খুঁজে পেতে সাহায্য করলে পুরস্কার দিতে পারেন। এটি ঐচ্ছিক।"
                                            : "You can offer a reward to encourage people to help find your lost item. This is optional."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={hasReward}
                                    onClick={() => {
                                        setHasReward(!hasReward);
                                        setError("");
                                    }}
                                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${hasReward
                                            ? "bg-green-600"
                                            : "bg-gray-300 dark:bg-gray-700"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${hasReward
                                                ? "left-6"
                                                : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            {hasReward && (
                                <div className="mt-6 space-y-5 border-t border-green-200 pt-5 dark:border-green-900">
                                    <div>
                                        <label className={labelClass}>
                                            {bn
                                                ? "পুরস্কারের ধরন *"
                                                : "Reward Type *"}
                                        </label>

                                        <div className="grid gap-3 sm:grid-cols-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setRewardType("CASH");
                                                    setRewardAmount("");
                                                    setRewardDescription("");
                                                }}
                                                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${rewardType === "CASH"
                                                        ? "border-green-600 bg-green-100 dark:bg-green-900/30"
                                                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
                                                    }`}
                                            >
                                                <Banknote
                                                    className="shrink-0 text-green-700 dark:text-green-400"
                                                    size={22}
                                                />

                                                <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                                    {bn ? "নগদ টাকা" : "Cash"}
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setRewardType("GIFT");
                                                    setRewardAmount("");
                                                    setRewardDescription("");
                                                }}
                                                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${rewardType === "GIFT"
                                                        ? "border-green-600 bg-green-100 dark:bg-green-900/30"
                                                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
                                                    }`}
                                            >
                                                <Gift
                                                    className="shrink-0 text-green-700 dark:text-green-400"
                                                    size={22}
                                                />

                                                <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                                    {bn ? "উপহার" : "Gift"}
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setRewardType("OTHER");
                                                    setRewardAmount("");
                                                    setRewardDescription("");
                                                }}
                                                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${rewardType === "OTHER"
                                                        ? "border-green-600 bg-green-100 dark:bg-green-900/30"
                                                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
                                                    }`}
                                            >
                                                <PackageSearch
                                                    className="shrink-0 text-green-700 dark:text-green-400"
                                                    size={22}
                                                />

                                                <span className="text-sm font-semibold text-gray-800 dark:text-white">
                                                    {bn ? "অন্যান্য" : "Other"}
                                                </span>
                                            </button>
                                        </div>
                                    </div>

                                    {rewardType === "CASH" && (
                                        <div>
                                            <label className={labelClass}>
                                                {bn
                                                    ? "পুরস্কারের পরিমাণ (টাকা) *"
                                                    : "Reward Amount (BDT) *"}
                                            </label>

                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-green-700 dark:text-green-400">
                                                    ৳
                                                </span>

                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="50000"
                                                    step="1"
                                                    value={rewardAmount}
                                                    onChange={(e) =>
                                                        setRewardAmount(e.target.value)
                                                    }
                                                    required
                                                    placeholder="500"
                                                    className={`${inputClass} pl-9`}
                                                />
                                            </div>

                                            <p className="mt-2 text-xs text-gray-500">
                                                {bn
                                                    ? "সর্বনিম্ন ১ টাকা এবং সর্বোচ্চ ৫০,০০০ টাকা।"
                                                    : "Minimum 1 BDT and maximum 50,000 BDT."}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label className={labelClass}>
                                            {rewardType === "CASH"
                                                ? (bn
                                                    ? "অতিরিক্ত বিবরণ (ঐচ্ছিক)"
                                                    : "Additional Description (Optional)")
                                                : (bn
                                                    ? "পুরস্কারের বিবরণ *"
                                                    : "Reward Description *")}
                                        </label>

                                        <textarea
                                            value={rewardDescription}
                                            onChange={(e) =>
                                                setRewardDescription(e.target.value)
                                            }
                                            required={rewardType !== "CASH"}
                                            maxLength={1000}
                                            rows={3}
                                            placeholder={
                                                rewardType === "CASH"
                                                    ? (bn
                                                        ? "পুরস্কার সম্পর্কে অতিরিক্ত তথ্য..."
                                                        : "Additional information about the reward...")
                                                    : (bn
                                                        ? "কী পুরস্কার দিতে চান তা লিখুন..."
                                                        : "Describe what reward you are offering...")
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            {bn
                                                ? "পুরস্কারের শর্ত (ঐচ্ছিক)"
                                                : "Reward Terms (Optional)"}
                                        </label>

                                        <textarea
                                            value={rewardTerms}
                                            onChange={(e) =>
                                                setRewardTerms(e.target.value)
                                            }
                                            maxLength={1000}
                                            rows={3}
                                            placeholder={
                                                bn
                                                    ? "যেমন: জিনিসটি সঠিকভাবে ফেরত দিলে পুরস্কার দেওয়া হবে।"
                                                    : "Example: Reward will be provided after the item is safely returned."
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5 text-gray-600 dark:bg-gray-900/70 dark:text-gray-400">
                                        <ShieldCheck
                                            size={17}
                                            className="mt-0.5 shrink-0 text-green-600"
                                        />

                                        <p>
                                            {bn
                                                ? "সতর্কতা: পুরস্কার দেওয়ার আগে জিনিসটির মালিকানা যাচাই করুন। কাউকে অগ্রিম টাকা বা ব্যাংকিং তথ্য দেবেন না। Lost & Found BD কোনো পুরস্কারের লেনদেন পরিচালনা করে না।"
                                                : "Safety: Verify ownership before providing a reward. Never send advance payments or share banking details. Lost & Found BD does not handle reward transactions."}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Images */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
                            {bn ? "জিনিসের ছবি" : "Item Photos"}
                        </h2>

                        <p className="mb-4 text-xs text-gray-500">
                            {bn
                                ? "সর্বোচ্চ ৫টি ছবি। প্রতিটি ছবি সর্বোচ্চ ৫ MB।"
                                : "Maximum 5 images. Each image up to 5 MB."}
                        </p>

                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50/50 px-4 py-8 transition hover:bg-green-50 dark:border-green-900 dark:bg-green-950/20">
                            <ImagePlus
                                size={32}
                                className="mb-3 text-green-600"
                            />

                            <span className="font-semibold text-gray-800 dark:text-white">
                                {bn ? "ছবি নির্বাচন করুন" : "Choose Images"}
                            </span>

                            <span className="mt-1 text-xs text-gray-500">
                                JPG, PNG, WebP
                            </span>

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                onChange={handleImages}
                                disabled={images.length >= 5}
                                className="hidden"
                            />
                        </label>

                        {images.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                                {images.map((image, index) => (
                                    <div
                                        key={`${image.name}-${index}`}
                                        className="relative overflow-hidden rounded-xl border dark:border-gray-700"
                                    >
                                        <img
                                            src={URL.createObjectURL(image)}
                                            alt={image.name}
                                            className="h-28 w-full object-cover"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white"
                                            aria-label="Remove image"
                                        >
                                            <X size={15} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Date */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <h2 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                            {bn ? "কখন হারিয়েছেন?" : "When Did You Lose It?"}
                        </h2>

                        <label className={labelClass}>
                            <span className="inline-flex items-center gap-2">
                                <CalendarDays size={16} />
                                {bn ? "হারানোর তারিখ *" : "Date Lost *"}
                            </span>
                        </label>

                        <input
                            type="date"
                            name="incidentDate"
                            value={form.incidentDate}
                            onChange={updateField}
                            required
                            max={new Date().toISOString().split("T")[0]}
                            className={inputClass}
                        />
                    </section>

                    {/* Location */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                            <MapPin size={20} className="text-green-600" />
                            {bn ? "হারানোর স্থান" : "Lost Location"}
                        </h2>

                        <p className="mb-5 text-xs text-gray-500">
                            {bn
                                ? "যে স্থানে জিনিসটি হারিয়েছেন, সেই স্থানের তথ্য দিন।"
                                : "Enter the location where you lost the item."}
                        </p>

                        <div className="grid gap-5 sm:grid-cols-2">
                            {[
                                {
                                    name: "division",
                                    label: bn ? "বিভাগ *" : "Division *",
                                },
                                {
                                    name: "district",
                                    label: bn ? "জেলা *" : "District *",
                                },
                                {
                                    name: "upazila",
                                    label: bn ? "উপজেলা *" : "Upazila *",
                                },
                                {
                                    name: "union",
                                    label: bn ? "ইউনিয়ন" : "Union",
                                },
                                {
                                    name: "village",
                                    label: bn ? "গ্রাম" : "Village",
                                },
                                {
                                    name: "ward",
                                    label: bn ? "ওয়ার্ড" : "Ward",
                                },
                            ].map((field) => (
                                <div key={field.name}>
                                    <label className={labelClass}>
                                        {field.label}
                                    </label>

                                    <input
                                        name={field.name}
                                        value={form[field.name as keyof typeof form]}
                                        onChange={updateField}
                                        required={[
                                            "division",
                                            "district",
                                            "upazila",
                                        ].includes(field.name)}
                                        className={inputClass}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="mt-5">
                            <label className={labelClass}>
                                {bn
                                    ? "বিস্তারিত ঠিকানা"
                                    : "Additional Address"}
                            </label>

                            <textarea
                                name="address"
                                value={form.address}
                                onChange={updateField}
                                rows={3}
                                maxLength={500}
                                placeholder={
                                    bn
                                        ? "যেমন: বাজারের পাশে, স্কুলের সামনে..."
                                        : "Example: Near the market, in front of the school..."
                                }
                                className={inputClass}
                            />
                        </div>
                    </section>

                    {/* Error */}
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </div>
                    )}

                    {/* Submit */}
                    <div className="border-t border-gray-100 pt-6 dark:border-gray-800">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        size={20}
                                        className="animate-spin"
                                    />
                                    {bn ? "জমা হচ্ছে..." : "Submitting..."}
                                </>
                            ) : (
                                <>
                                    <Upload size={20} />
                                    {bn
                                        ? "রিপোর্ট জমা দিন"
                                        : "Submit Report"}
                                </>
                            )}
                        </button>

                        <p className="mt-3 text-center text-xs text-gray-500">
                            {bn
                                ? "রিপোর্ট জমা দেওয়ার আগে তথ্যগুলো ভালোভাবে যাচাই করুন।"
                                : "Please review your information before submitting."}
                        </p>
                    </div>
                </form>
            </div>
        </main>
    );
}