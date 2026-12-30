"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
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

type ReportData = {
    id: string;
    type: "LOST" | "FOUND";
    title: string;
    category: string;
    description: string;
    images: string[];
    contactNumber: string;
    division: string;
    district: string;
    upazila: string;
    union: string;
    village: string;
    ward: string;
    address: string;
    incidentDate: string;
    hasReward: boolean;
    rewardType: string;
    rewardAmount: string;
    rewardDescription: string;
    rewardTerms: string;
    whatsappNumber: string;
    whatsappEnabled: boolean;
};

type Props = {
    locale: string;
    report: ReportData;
};

type NewImage = {
    file: File;
    preview: string;
};

export default function ReportEditForm({ locale, report }: Props) {
    const bn = locale === "bn";

    const [existingImages, setExistingImages] = useState<string[]>(
        report.images
    );

    const [newImages, setNewImages] = useState<NewImage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [hasReward, setHasReward] = useState(report.hasReward);
    const [rewardType, setRewardType] = useState<RewardType>(
        (report.rewardType as RewardType) || "CASH"
    );
    const [rewardAmount, setRewardAmount] = useState(report.rewardAmount);
    const [rewardDescription, setRewardDescription] = useState(
        report.rewardDescription
    );
    const [rewardTerms, setRewardTerms] = useState(report.rewardTerms);

    const [contactNumber, setContactNumber] = useState(
        report.contactNumber
    );

    const [whatsappNumber, setWhatsappNumber] = useState(
        report.whatsappNumber
    );

    const [whatsappEnabled, setWhatsappEnabled] = useState(
        report.whatsappEnabled
    );

    const [form, setForm] = useState({
        title: report.title,
        category: report.category,
        description: report.description,
        incidentDate: report.incidentDate,
        division: report.division,
        district: report.district,
        upazila: report.upazila,
        union: report.union,
        village: report.village,
        ward: report.ward,
        address: report.address,
    });

    const totalImages = existingImages.length + newImages.length;

    useEffect(() => {
        return () => {
            newImages.forEach((image) => {
                URL.revokeObjectURL(image.preview);
            });
        };
    }, [newImages]);

    function updateField(
        e: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function handleImages(e: ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files || []);

        if (totalImages + selected.length > 5) {
            setError(
                bn
                    ? "সর্বোচ্চ ৫টি ছবি রাখা যাবে।"
                    : "You can keep a maximum of 5 images."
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

        const preparedImages = selected.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setNewImages((prev) => [...prev, ...preparedImages]);
        setError("");
        e.target.value = "";
    }

    function removeExistingImage(index: number) {
        setExistingImages((prev) =>
            prev.filter((_, i) => i !== index)
        );
        setError("");
    }

    function removeNewImage(index: number) {
        setNewImages((prev) => {
            const image = prev[index];

            if (image) {
                URL.revokeObjectURL(image.preview);
            }

            return prev.filter((_, i) => i !== index);
        });

        setError("");
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (totalImages === 0) {
            setError(
                bn
                    ? "কমপক্ষে একটি ছবি রাখতে হবে।"
                    : "At least one image is required."
            );
            return;
        }

        if (totalImages > 5) {
            setError(
                bn
                    ? "সর্বোচ্চ ৫টি ছবি রাখা যাবে।"
                    : "Maximum 5 images are allowed."
            );
            return;
        }

        if (
            !form.title.trim() ||
            !form.category.trim() ||
            form.description.trim().length < 10
        ) {
            setError(
                bn
                    ? "সঠিকভাবে জিনিসের তথ্য পূরণ করুন।"
                    : "Please complete the item information correctly."
            );
            return;
        }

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

        if (!form.incidentDate) {
            setError(
                bn
                    ? "তারিখ নির্বাচন করুন।"
                    : "Please select a date."
            );
            return;
        }

        if (
            !form.division.trim() ||
            !form.district.trim() ||
            !form.upazila.trim()
        ) {
            setError(
                bn
                    ? "বিভাগ, জেলা ও উপজেলা পূরণ করুন।"
                    : "Division, district and upazila are required."
            );
            return;
        }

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

            formData.append(
                "existingImages",
                JSON.stringify(existingImages)
            );

            newImages.forEach(({ file }) => {
                formData.append("newImages", file);
            });

            formData.append("contactNumber", normalizedContact);
            formData.append("whatsappNumber", normalizedWhatsApp);
            formData.append(
                "whatsappEnabled",
                String(whatsappEnabled)
            );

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

            const response = await fetch(
                `/api/reports/${report.id}`,
                {
                    method: "PUT",
                    body: formData,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    (bn
                        ? "রিপোর্ট আপডেট করা যায়নি।"
                        : "Failed to update report.")
                );
            }

            window.location.href = `/${locale}/reports/${report.id}`;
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

                <Link
                    href={`/${locale}/my-reports`}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800 dark:text-green-400"
                >
                    <ArrowLeft size={18} />
                    {bn ? "আমার রিপোর্টে ফিরে যান" : "Back to My Reports"}
                </Link>

                <div className="mb-8">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                        <PackageSearch size={28} />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {bn ? "রিপোর্ট সম্পাদনা করুন" : "Edit Report"}
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {bn
                            ? "রিপোর্টের তথ্য পরিবর্তন করে Save Changes চাপুন।"
                            : "Update your report information and save your changes."}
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

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        {bn ? "যোগাযোগের নম্বর" : "Contact Number"}
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "এই রিপোর্টের জন্য যোগাযোগের নম্বর।"
                                            : "Phone number for this report."}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <label className={labelClass}>
                                    Contact Number *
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
                            </div>
                        </div>
                    </section>

                    {/* WhatsApp */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/20">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                                    <MessageCircle size={23} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        WhatsApp Contact
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "WhatsApp-এর মাধ্যমে যোগাযোগের সুযোগ দিন।"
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
                                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${whatsappEnabled ? "left-6" : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            <div className="mt-5">
                                <label className={labelClass}>
                                    {bn ? "WhatsApp নম্বর" : "WhatsApp Number"}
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
                            </div>

                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5 text-gray-600 dark:bg-gray-900/70 dark:text-gray-400">
                                <ShieldCheck
                                    size={17}
                                    className="mt-0.5 shrink-0 text-green-600"
                                />

                                <p>
                                    {bn
                                        ? "WhatsApp চালু করলে নম্বরটি রিপোর্টের Details পেজে দেখা যাবে।"
                                        : "When enabled, your WhatsApp number will appear on the report Details page."}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Reward */}
                    <section className="border-t border-gray-100 pt-7 dark:border-gray-800">
                        <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5 dark:border-green-900 dark:bg-green-950/20">
                            <div className="flex items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                                    <Gift size={23} />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        {bn ? "পুরস্কার দিতে চান?" : "Offer a Reward?"}
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                        {bn
                                            ? "পুরস্কার দেওয়া ঐচ্ছিক।"
                                            : "Offering a reward is optional."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={hasReward}
                                    onClick={() => {
                                        setHasReward((prev) => !prev);
                                        setError("");
                                    }}
                                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${hasReward
                                            ? "bg-green-600"
                                            : "bg-gray-300 dark:bg-gray-700"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${hasReward ? "left-6" : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            {hasReward && (
                                <div className="mt-6 space-y-5 border-t border-green-200 pt-5 dark:border-green-900">
                                    <div>
                                        <label className={labelClass}>
                                            {bn ? "পুরস্কারের ধরন *" : "Reward Type *"}
                                        </label>

                                        <div className="grid gap-3 sm:grid-cols-3">
                                            {([
                                                ["CASH", bn ? "নগদ টাকা" : "Cash"],
                                                ["GIFT", bn ? "উপহার" : "Gift"],
                                                ["OTHER", bn ? "অন্যান্য" : "Other"],
                                            ] as const).map(([type, label]) => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => {
                                                        setRewardType(type);
                                                        setRewardAmount("");
                                                        setRewardDescription("");
                                                    }}
                                                    className={`rounded-xl border p-4 text-sm font-semibold transition ${rewardType === type
                                                            ? "border-green-600 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                                            : "border-gray-200 bg-white text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                                        }`}
                                                >
                                                    {type === "CASH" && (
                                                        <Banknote className="mx-auto mb-2" size={22} />
                                                    )}
                                                    {type === "GIFT" && (
                                                        <Gift className="mx-auto mb-2" size={22} />
                                                    )}
                                                    {type === "OTHER" && (
                                                        <PackageSearch className="mx-auto mb-2" size={22} />
                                                    )}
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {rewardType === "CASH" && (
                                        <div>
                                            <label className={labelClass}>
                                                {bn
                                                    ? "পুরস্কারের পরিমাণ (টাকা) *"
                                                    : "Reward Amount (BDT) *"}
                                            </label>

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
                                                className={inputClass}
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <label className={labelClass}>
                                            {rewardType === "CASH"
                                                ? (bn ? "অতিরিক্ত বিবরণ (ঐচ্ছিক)" : "Additional Description (Optional)")
                                                : (bn ? "পুরস্কারের বিবরণ *" : "Reward Description *")}
                                        </label>

                                        <textarea
                                            value={rewardDescription}
                                            onChange={(e) =>
                                                setRewardDescription(e.target.value)
                                            }
                                            required={rewardType !== "CASH"}
                                            maxLength={1000}
                                            rows={3}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            {bn ? "পুরস্কারের শর্ত (ঐচ্ছিক)" : "Reward Terms (Optional)"}
                                        </label>

                                        <textarea
                                            value={rewardTerms}
                                            onChange={(e) =>
                                                setRewardTerms(e.target.value)
                                            }
                                            maxLength={1000}
                                            rows={3}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5 text-gray-600 dark:bg-gray-900/70 dark:text-gray-400">
                                        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-green-600" />
                                        <p>
                                            {bn
                                                ? "পুরস্কার দেওয়ার আগে জিনিসটির মালিকানা যাচাই করুন।"
                                                : "Verify ownership before providing a reward."}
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
                                ? `মোট ${totalImages}/৫টি ছবি। প্রতিটি ছবি সর্বোচ্চ ৫ MB।`
                                : `${totalImages}/5 images. Each image up to 5 MB.`}
                        </p>

                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50/50 px-4 py-8 transition hover:bg-green-50 dark:border-green-900 dark:bg-green-950/20">
                            <ImagePlus size={32} className="mb-3 text-green-600" />

                            <span className="font-semibold text-gray-800 dark:text-white">
                                {bn ? "নতুন ছবি নির্বাচন করুন" : "Choose New Images"}
                            </span>

                            <span className="mt-1 text-xs text-gray-500">
                                JPG, PNG, WebP
                            </span>

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                onChange={handleImages}
                                disabled={totalImages >= 5}
                                className="hidden"
                            />
                        </label>

                        {totalImages > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                                {existingImages.map((image, index) => (
                                    <div
                                        key={image}
                                        className="relative overflow-hidden rounded-xl border dark:border-gray-700"
                                    >
                                        <img
                                            src={image}
                                            alt="Existing report"
                                            className="h-28 w-full object-cover"
                                        />

                                        <span className="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                                            {bn ? "পুরোনো ছবি" : "Existing"}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(index)}
                                            className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white"
                                            aria-label="Remove image"
                                        >
                                            <X size={15} />
                                        </button>
                                    </div>
                                ))}

                                {newImages.map((image, index) => (
                                    <div
                                        key={image.preview}
                                        className="relative overflow-hidden rounded-xl border dark:border-gray-700"
                                    >
                                        <img
                                            src={image.preview}
                                            alt={image.file.name}
                                            className="h-28 w-full object-cover"
                                        />

                                        <span className="absolute bottom-1 left-1 rounded bg-green-700 px-2 py-1 text-[10px] text-white">
                                            {bn ? "নতুন ছবি" : "New"}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => removeNewImage(index)}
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
                            {bn
                                ? (report.type === "LOST" ? "কখন হারিয়েছেন?" : "কখন পেয়েছেন?")
                                : (report.type === "LOST" ? "When Did You Lose It?" : "When Did You Find It?")}
                        </h2>

                        <label className={labelClass}>
                            <span className="inline-flex items-center gap-2">
                                <CalendarDays size={16} />
                                {bn ? "তারিখ *" : "Date *"}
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
                            {bn ? "ঘটনার স্থান" : "Incident Location"}
                        </h2>

                        <p className="mb-5 text-xs text-gray-500">
                            {bn
                                ? "যে স্থানে জিনিসটি হারিয়েছেন বা পেয়েছেন, সেই স্থানের তথ্য দিন।"
                                : "Enter the location where the item was lost or found."}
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
                                {bn ? "বিস্তারিত ঠিকানা" : "Additional Address"}
                            </label>

                            <textarea
                                name="address"
                                value={form.address}
                                onChange={updateField}
                                rows={3}
                                maxLength={500}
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
                                    <Loader2 size={20} className="animate-spin" />
                                    {bn ? "আপডেট হচ্ছে..." : "Updating..."}
                                </>
                            ) : (
                                <>
                                    <Upload size={20} />
                                    {bn ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes"}
                                </>
                            )}
                        </button>

                        <p className="mt-3 text-center text-xs text-gray-500">
                            {bn
                                ? "সংরক্ষণ করার আগে তথ্যগুলো যাচাই করুন।"
                                : "Please review your information before saving."}
                        </p>
                    </div>
                </form>
            </div>
        </main>
    );
}