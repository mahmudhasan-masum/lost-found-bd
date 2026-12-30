
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ImagePlus,
    Loader2,
    MapPin,
    User,
    FileText,
    ShieldCheck,
    Trash2,
    Upload,
} from "lucide-react";

type CaseType = "MISSING_PERSON" | "FOUND_PERSON";

type Props = {
    locale: string;
    bn: boolean;
    initialCaseType?: CaseType;
};

type MissingPersonFormData = {
    caseType: CaseType;
    personName: string;
    publicName: string;
    nickname: string;
    age: string;
    ageIsApproximate: boolean;
    gender: string;
    height: string;
    physicalDescription: string;
    distinguishingMarks: string;
    clothingDescription: string;
    incidentDate: string;
    incidentTime: string;
    division: string;
    district: string;
    upazila: string;
    union: string;
    village: string;
    lastSeenArea: string;
    circumstances: string;
    additionalInformation: string;
    reporterName: string;
    reporterRelationship: string;
    reporterPhone: string;
    reporterEmail: string;
    policeReportNumber: string;
    consentToPublish: boolean;
    consentToImage: boolean;
};

type FieldProps = {
    label: string;
    name: keyof MissingPersonFormData;
    value: string;
    placeholder?: string;
    type?: string;
    required?: boolean;
    onChange: (name: keyof MissingPersonFormData, value: string) => void;
};

type TextAreaProps = {
    label: string;
    name: keyof MissingPersonFormData;
    value: string;
    rows?: number;
    onChange: (name: keyof MissingPersonFormData, value: string) => void;
};

const initialFormData: MissingPersonFormData = {
    caseType: "MISSING_PERSON",
    personName: "",
    publicName: "",
    nickname: "",
    age: "",
    ageIsApproximate: false,
    gender: "",
    height: "",
    physicalDescription: "",
    distinguishingMarks: "",
    clothingDescription: "",
    incidentDate: "",
    incidentTime: "",
    division: "",
    district: "",
    upazila: "",
    union: "",
    village: "",
    lastSeenArea: "",
    circumstances: "",
    additionalInformation: "",
    reporterName: "",
    reporterRelationship: "",
    reporterPhone: "",
    reporterEmail: "",
    policeReportNumber: "",
    consentToPublish: false,
    consentToImage: false,
};

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:ring-emerald-900";

const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";

function Field({
    label,
    name,
    value,
    placeholder,
    type = "text",
    required = false,
    onChange,
}: FieldProps) {
    return (
        <div>
            <label className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <input
                type={type}
                value={value}
                onChange={(e) => onChange(name, e.target.value)}
                placeholder={placeholder}
                className={inputClass}
            />
        </div>
    );
}

function TextArea({
    label,
    name,
    value,
    rows = 4,
    onChange,
}: TextAreaProps) {
    return (
        <div>
            <label className={labelClass}>{label}</label>

            <textarea
                rows={rows}
                value={value}
                onChange={(e) => onChange(name, e.target.value)}
                className={`${inputClass} resize-y`}
            />
        </div>
    );
}

export default function CreateMissingPersonForm({
    locale,
    bn,
    initialCaseType,
}: Props) {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [step, setStep] = useState(1);

    const [form, setForm] = useState<MissingPersonFormData>({
        ...initialFormData,
        caseType: initialCaseType || "MISSING_PERSON",
    });

    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const text = {
        title: bn ? "নতুন রিপোর্ট তৈরি করুন" : "Create a New Report",

        subtitle: bn
            ? "নিখোঁজ বা পাওয়া ব্যক্তির তথ্য দিয়ে রিপোর্ট জমা দিন।"
            : "Submit a report about a missing or found person.",

        steps: bn
            ? ["ব্যক্তির তথ্য", "ঘটনার তথ্য", "যোগাযোগ", "গোপনীয়তা"]
            : ["Person Details", "Incident Details", "Contact", "Privacy"],

        missing: bn ? "নিখোঁজ ব্যক্তি" : "Missing Person",
        found: bn ? "পাওয়া ব্যক্তি" : "Found Person",

        personName: bn ? "ব্যক্তির নাম" : "Person's Name",
        publicName: bn ? "প্রকাশযোগ্য নাম" : "Public Name",
        nickname: bn ? "ডাকনাম" : "Nickname",
        age: bn ? "বয়স" : "Age",
        approximateAge: bn ? "বয়স আনুমানিক" : "Age is approximate",
        gender: bn ? "লিঙ্গ" : "Gender",
        height: bn ? "উচ্চতা" : "Height",
        physicalDescription: bn ? "শারীরিক বর্ণনা" : "Physical Description",
        distinguishingMarks: bn ? "বিশেষ চিহ্ন" : "Distinguishing Marks",
        clothingDescription: bn ? "পোশাকের বিবরণ" : "Clothing Description",

        incidentDate: bn ? "ঘটনার তারিখ" : "Incident Date",
        incidentTime: bn ? "ঘটনার সময়" : "Incident Time",
        division: bn ? "বিভাগ" : "Division",
        district: bn ? "জেলা" : "District",
        upazila: bn ? "উপজেলা / থানা" : "Upazila / Police Station",
        union: bn ? "ইউনিয়ন" : "Union",
        village: bn ? "গ্রাম / এলাকা" : "Village / Area",
        lastSeenArea: bn ? "সর্বশেষ দেখা যাওয়ার স্থান" : "Last Seen Location",
        circumstances: bn ? "ঘটনার বিবরণ" : "Incident Description",
        additionalInformation: bn ? "অতিরিক্ত তথ্য" : "Additional Information",

        reporterName: bn ? "আপনার নাম" : "Your Name",
        reporterRelationship: bn ? "ব্যক্তির সাথে সম্পর্ক" : "Your Relationship",
        reporterPhone: bn ? "মোবাইল নম্বর" : "Phone Number",
        reporterEmail: bn ? "ইমেইল (ঐচ্ছিক)" : "Email (Optional)",

        policeReportNumber: bn
            ? "জিডি / পুলিশ রিপোর্ট নম্বর (ঐচ্ছিক)"
            : "Police Report Number (Optional)",

        privacyTitle: bn ? "গোপনীয়তা ও সম্মতি" : "Privacy & Consent",

        publishConsent: bn
            ? "আমি সম্মতি দিচ্ছি যে প্রয়োজনীয় যাচাইয়ের পর রিপোর্টের অনুমোদিত তথ্য প্রকাশ করা যাবে।"
            : "I consent to publishing approved report information after necessary review.",

        imageConsent: bn
            ? "আমি সম্মতি দিচ্ছি যে আপলোড করা ছবিগুলো যাচাইয়ের পর প্রকাশ করা যেতে পারে।"
            : "I consent to uploaded images being published after review.",

        privacyNote: bn
            ? "আপনার ফোন নম্বর, ইমেইল ও ব্যক্তিগত যোগাযোগের তথ্য পাবলিক করা হবে না।"
            : "Your phone number, email, and private contact information will not be public.",

        upload: bn ? "ছবি আপলোড করুন" : "Upload Images",

        uploadHint: bn
            ? "সর্বোচ্চ ৫টি ছবি, প্রতিটি ৫ MB। JPG, PNG অথবা WebP।"
            : "Maximum 5 images, 5 MB each. JPG, PNG or WebP.",

        previous: bn ? "পূর্ববর্তী" : "Previous",
        next: bn ? "পরবর্তী" : "Next",
        submit: bn ? "রিপোর্ট জমা দিন" : "Submit Report",
        submitting: bn ? "জমা হচ্ছে..." : "Submitting...",

        required: bn ? "এই তথ্যটি প্রয়োজন।" : "This field is required.",

        imageError: bn
            ? "সর্বোচ্চ ৫টি ছবি আপলোড করা যাবে।"
            : "You can upload a maximum of 5 images.",

        imageSizeError: bn
            ? "প্রতিটি ছবির সাইজ ৫ MB-এর কম হতে হবে।"
            : "Each image must be smaller than 5 MB.",

        imageTypeError: bn
            ? "শুধু JPG, PNG এবং WebP ছবি আপলোড করা যাবে।"
            : "Only JPG, PNG and WebP images are allowed.",

        remove: bn ? "ছবি মুছুন" : "Remove Image",

        successTitle: bn
            ? "রিপোর্ট সফলভাবে জমা হয়েছে!"
            : "Report Submitted Successfully!",

        successDescription: bn
            ? "আপনার রিপোর্টটি আমাদের কাছে জমা হয়েছে। Admin যাচাই করার পর অনুমোদিত তথ্য প্রকাশ করা হবে।"
            : "Your report has been submitted. Approved information will be published after admin review.",

        pendingStatus: bn
            ? "যাচাইয়ের অপেক্ষায়"
            : "Pending Review",

        backHome: bn ? "হোম পেজে ফিরে যান" : "Back to Home",

        createAnother: bn
            ? "আরেকটি রিপোর্ট তৈরি করুন"
            : "Create Another Report",
    };

    function updateField(
        name: keyof MissingPersonFormData,
        value: string | boolean
    ) {
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function updateTextField(
        name: keyof MissingPersonFormData,
        value: string
    ) {
        updateField(name, value);
    }

    useEffect(() => {
        return () => {
            previews.forEach((preview) => URL.revokeObjectURL(preview));
        };
    }, [previews]);

    function handleImages(files: FileList | null) {
        if (!files) return;

        setError("");

        const selectedFiles = Array.from(files);

        if (images.length + selectedFiles.length > 5) {
            setError(text.imageError);
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        for (const file of selectedFiles) {
            if (!allowedTypes.includes(file.type)) {
                setError(text.imageTypeError);
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError(text.imageSizeError);
                return;
            }
        }

        setImages((previous) => [...previous, ...selectedFiles]);

        setPreviews((previous) => [
            ...previous,
            ...selectedFiles.map((file) => URL.createObjectURL(file)),
        ]);
    }

    function removeImage(index: number) {
        setImages((previous) =>
            previous.filter((_, i) => i !== index)
        );

        setPreviews((previous) => {
            URL.revokeObjectURL(previous[index]);
            return previous.filter((_, i) => i !== index);
        });
    }

    function validateStep(): boolean {
        setError("");

        if (step === 1) {
            if (
                form.caseType === "MISSING_PERSON" &&
                !form.personName.trim()
            ) {
                setError(text.required);
                return false;
            }

            if (form.age && Number(form.age) < 0) {
                setError(
                    bn ? "বয়স সঠিকভাবে লিখুন।" : "Please enter a valid age."
                );
                return false;
            }
        }

        if (step === 2) {
            if (
                !form.incidentDate ||
                !form.division.trim() ||
                !form.district.trim() ||
                !form.upazila.trim() ||
                !form.lastSeenArea.trim() ||
                form.circumstances.trim().length < 10
            ) {
                setError(
                    bn
                        ? "তারিখ, অবস্থান এবং কমপক্ষে ১০ অক্ষরের ঘটনার বিবরণ দিন।"
                        : "Provide the date, location, and an incident description of at least 10 characters."
                );
                return false;
            }
        }

        if (step === 3) {
            if (
                !form.reporterName.trim() ||
                !form.reporterRelationship.trim() ||
                !form.reporterPhone.trim()
            ) {
                setError(text.required);
                return false;
            }
        }

        if (step === 4) {
            if (!form.consentToPublish) {
                setError(
                    bn
                        ? "রিপোর্ট প্রকাশের সম্মতি দিতে হবে।"
                        : "Please provide publishing consent."
                );
                return false;
            }

            if (images.length > 0 && !form.consentToImage) {
                setError(
                    bn
                        ? "ছবি আপলোড করলে ছবির সম্মতি দিতে হবে।"
                        : "Please provide image consent when uploading images."
                );
                return false;
            }
        }

        return true;
    }

    function nextStep() {
        if (!validateStep()) return;

        setStep((previous) => Math.min(previous + 1, 4));
    }

    function previousStep() {
        setError("");

        setStep((previous) => Math.max(previous - 1, 1));
    }

    async function handleSubmit() {
        if (!validateStep()) return;

        setLoading(true);
        setError("");

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, String(value));
            });

            images.forEach((image) => {
                formData.append("images", image);
            });

            const response = await fetch("/api/missing-persons", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (response.status === 401) {
                router.push(`/${locale}/login`);
                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error ||
                    (bn
                        ? "রিপোর্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।"
                        : "Could not submit the report. Please try again.")
                );
            }

            // রিপোর্ট সফলভাবে জমা হয়েছে
            setSubmitted(true);

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।"
                        : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    // =========================================
    // SUCCESS SCREEN
    // =========================================

    if (submitted) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 dark:bg-gray-950">
                <div className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-800 dark:bg-gray-900">

                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <CheckCircle2 size={42} />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {text.successTitle}
                    </h1>

                    <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">
                        {text.successDescription}
                    </p>

                    <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-900/20">
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                            {text.pendingStatus}
                        </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-3">

                        <button
                            type="button"
                            onClick={() => router.push(`/${locale}`)}
                            className="w-full rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
                        >
                            {text.backHome}
                        </button>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="w-full rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            {text.createAnother}
                        </button>

                    </div>
                </div>
            </main>
        );
    }

    // =========================================
    // MAIN FORM
    // =========================================

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
            <div className="mx-auto max-w-4xl">

                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                        <ShieldCheck size={28} />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                        {text.title}
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {text.subtitle}
                    </p>
                </div>

                {/* Progress */}
                <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">

                    <div className="mb-4 flex items-center justify-between">
                        {text.steps.map((item, index) => {
                            const number = index + 1;
                            const active = step === number;
                            const completed = step > number;

                            return (
                                <div
                                    key={item}
                                    className="flex flex-1 flex-col items-center gap-2"
                                >
                                    <div
                                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${completed
                                                ? "bg-emerald-600 text-white"
                                                : active
                                                    ? "bg-emerald-100 text-emerald-700 ring-2 ring-emerald-600 dark:bg-emerald-900 dark:text-emerald-300"
                                                    : "bg-gray-100 text-gray-400 dark:bg-gray-800"
                                            }`}
                                    >
                                        {completed ? (
                                            <CheckCircle2 size={18} />
                                        ) : (
                                            number
                                        )}
                                    </div>

                                    <span
                                        className={`hidden text-xs font-medium sm:block ${active
                                                ? "text-emerald-700 dark:text-emerald-400"
                                                : "text-gray-400"
                                            }`}
                                    >
                                        {item}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                            style={{ width: `${(step / 4) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">

                    {/* Step 1 */}
                    {step === 1 && (
                        <section>
                            <div className="mb-6 flex items-center gap-3">
                                <User className="text-emerald-600" />

                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {text.steps[0]}
                                </h2>
                            </div>

                            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                <button
                                    type="button"
                                    onClick={() =>
                                        updateField("caseType", "MISSING_PERSON")
                                    }
                                    className={`rounded-xl border p-4 text-left transition ${form.caseType === "MISSING_PERSON"
                                            ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                                            : "border-gray-200 dark:border-gray-700"
                                        }`}
                                >
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {text.missing}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        updateField("caseType", "FOUND_PERSON")
                                    }
                                    className={`rounded-xl border p-4 text-left transition ${form.caseType === "FOUND_PERSON"
                                            ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20"
                                            : "border-gray-200 dark:border-gray-700"
                                        }`}
                                >
                                    <span className="font-semibold text-gray-900 dark:text-white">
                                        {text.found}
                                    </span>
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <Field
                                    label={text.personName}
                                    name="personName"
                                    value={form.personName}
                                    required={form.caseType === "MISSING_PERSON"}
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.publicName}
                                    name="publicName"
                                    value={form.publicName}
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.nickname}
                                    name="nickname"
                                    value={form.nickname}
                                    onChange={updateTextField}
                                />

                                <div>
                                    <Field
                                        label={text.age}
                                        name="age"
                                        value={form.age}
                                        type="number"
                                        onChange={updateTextField}
                                    />

                                    <label className="mt-3 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                                        <input
                                            type="checkbox"
                                            checked={form.ageIsApproximate}
                                            onChange={(e) =>
                                                updateField(
                                                    "ageIsApproximate",
                                                    e.target.checked
                                                )
                                            }
                                            className="h-4 w-4 accent-emerald-600"
                                        />

                                        {text.approximateAge}
                                    </label>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {text.gender}
                                    </label>

                                    <select
                                        value={form.gender}
                                        onChange={(e) =>
                                            updateField("gender", e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            {bn ? "নির্বাচন করুন" : "Select"}
                                        </option>

                                        <option value="MALE">
                                            {bn ? "পুরুষ" : "Male"}
                                        </option>

                                        <option value="FEMALE">
                                            {bn ? "নারী" : "Female"}
                                        </option>

                                        <option value="OTHER">
                                            {bn ? "অন্যান্য" : "Other"}
                                        </option>

                                        <option value="UNKNOWN">
                                            {bn ? "জানা নেই" : "Unknown"}
                                        </option>
                                    </select>
                                </div>

                                <Field
                                    label={text.height}
                                    name="height"
                                    value={form.height}
                                    onChange={updateTextField}
                                />
                            </div>

                            <div className="mt-5 space-y-5">

                                <TextArea
                                    label={text.physicalDescription}
                                    name="physicalDescription"
                                    value={form.physicalDescription}
                                    onChange={updateTextField}
                                />

                                <TextArea
                                    label={text.distinguishingMarks}
                                    name="distinguishingMarks"
                                    value={form.distinguishingMarks}
                                    rows={3}
                                    onChange={updateTextField}
                                />

                                <TextArea
                                    label={text.clothingDescription}
                                    name="clothingDescription"
                                    value={form.clothingDescription}
                                    rows={3}
                                    onChange={updateTextField}
                                />
                            </div>

                            {/* Images */}
                            <div className="mt-7 border-t border-gray-100 pt-6 dark:border-gray-800">

                                <label className={labelClass}>
                                    {text.upload}
                                </label>

                                <p className="mb-4 text-xs text-gray-500">
                                    {text.uploadHint}
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-7 text-gray-500 transition hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-gray-700 dark:hover:bg-emerald-900/10"
                                >
                                    <ImagePlus
                                        size={30}
                                        className="mb-2 text-emerald-600"
                                    />

                                    <span className="text-sm font-semibold">
                                        {bn
                                            ? "ছবি নির্বাচন করুন"
                                            : "Choose Images"}
                                    </span>

                                    <span className="mt-1 text-xs">
                                        JPG, PNG, WebP
                                    </span>
                                </button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    hidden
                                    onChange={(e) => {
                                        handleImages(e.target.files);
                                        e.target.value = "";
                                    }}
                                />

                                {previews.length > 0 && (
                                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">

                                        {previews.map((preview, index) => (
                                            <div
                                                key={preview}
                                                className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
                                            >
                                                <img
                                                    src={preview}
                                                    alt={`Preview ${index + 1}`}
                                                    className="h-28 w-full object-cover"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeImage(index)
                                                    }
                                                    aria-label={text.remove}
                                                    className="absolute right-2 top-2 rounded-lg bg-red-600 p-2 text-white"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Step 2 */}
                    {step === 2 && (
                        <section>
                            <div className="mb-6 flex items-center gap-3">
                                <MapPin className="text-emerald-600" />

                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {text.steps[1]}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <Field
                                    label={text.incidentDate}
                                    name="incidentDate"
                                    value={form.incidentDate}
                                    type="date"
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.incidentTime}
                                    name="incidentTime"
                                    value={form.incidentTime}
                                    type="time"
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.division}
                                    name="division"
                                    value={form.division}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.district}
                                    name="district"
                                    value={form.district}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.upazila}
                                    name="upazila"
                                    value={form.upazila}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.union}
                                    name="union"
                                    value={form.union}
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.village}
                                    name="village"
                                    value={form.village}
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.lastSeenArea}
                                    name="lastSeenArea"
                                    value={form.lastSeenArea}
                                    required
                                    onChange={updateTextField}
                                />
                            </div>

                            <div className="mt-5 space-y-5">

                                <TextArea
                                    label={text.circumstances}
                                    name="circumstances"
                                    value={form.circumstances}
                                    rows={6}
                                    onChange={updateTextField}
                                />

                                <TextArea
                                    label={text.additionalInformation}
                                    name="additionalInformation"
                                    value={form.additionalInformation}
                                    onChange={updateTextField}
                                />
                            </div>
                        </section>
                    )}

                    {/* Step 3 */}
                    {step === 3 && (
                        <section>
                            <div className="mb-6 flex items-center gap-3">
                                <User className="text-emerald-600" />

                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {text.steps[2]}
                                </h2>
                            </div>

                            <div className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
                                {text.privacyNote}
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <Field
                                    label={text.reporterName}
                                    name="reporterName"
                                    value={form.reporterName}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.reporterRelationship}
                                    name="reporterRelationship"
                                    value={form.reporterRelationship}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.reporterPhone}
                                    name="reporterPhone"
                                    value={form.reporterPhone}
                                    required
                                    onChange={updateTextField}
                                />

                                <Field
                                    label={text.reporterEmail}
                                    name="reporterEmail"
                                    value={form.reporterEmail}
                                    type="email"
                                    onChange={updateTextField}
                                />

                                <div className="sm:col-span-2">
                                    <Field
                                        label={text.policeReportNumber}
                                        name="policeReportNumber"
                                        value={form.policeReportNumber}
                                        onChange={updateTextField}
                                    />
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Step 4 */}
                    {step === 4 && (
                        <section>
                            <div className="mb-6 flex items-center gap-3">
                                <ShieldCheck className="text-emerald-600" />

                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {text.privacyTitle}
                                </h2>
                            </div>

                            <div className="space-y-5">

                                <label className="flex cursor-pointer gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={form.consentToPublish}
                                        onChange={(e) =>
                                            updateField(
                                                "consentToPublish",
                                                e.target.checked
                                            )
                                        }
                                        className="mt-1 h-5 w-5 accent-emerald-600"
                                    />

                                    <span className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                                        {text.publishConsent}
                                    </span>
                                </label>

                                {images.length > 0 && (
                                    <label className="flex cursor-pointer gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                                        <input
                                            type="checkbox"
                                            checked={form.consentToImage}
                                            onChange={(e) =>
                                                updateField(
                                                    "consentToImage",
                                                    e.target.checked
                                                )
                                            }
                                            className="mt-1 h-5 w-5 accent-emerald-600"
                                        />

                                        <span className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                                            {text.imageConsent}
                                        </span>
                                    </label>
                                )}

                                <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                                    {text.privacyNote}
                                </div>

                                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">

                                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                                        <FileText
                                            size={18}
                                            className="text-emerald-600"
                                        />

                                        {bn ? "রিপোর্টের সারাংশ" : "Report Summary"}
                                    </h3>

                                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">

                                        <p>
                                            <strong>
                                                {bn ? "ধরন: " : "Type: "}
                                            </strong>

                                            {form.caseType === "MISSING_PERSON"
                                                ? text.missing
                                                : text.found}
                                        </p>

                                        <p>
                                            <strong>
                                                {bn ? "নাম: " : "Name: "}
                                            </strong>

                                            {form.publicName ||
                                                form.personName ||
                                                (bn
                                                    ? "উল্লেখ নেই"
                                                    : "Not provided")}
                                        </p>

                                        <p>
                                            <strong>
                                                {bn ? "জেলা: " : "District: "}
                                            </strong>

                                            {form.district}
                                        </p>

                                        <p>
                                            <strong>
                                                {bn ? "ছবি: " : "Images: "}
                                            </strong>

                                            {images.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
                            {error}
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6 dark:border-gray-800">

                        <button
                            type="button"
                            onClick={previousStep}
                            disabled={step === 1 || loading}
                            className="flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <ArrowLeft size={17} />
                            {text.previous}
                        </button>

                        {step < 4 ? (
                            <button
                                type="button"
                                onClick={nextStep}
                                disabled={loading}
                                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {text.next}
                                <ArrowRight size={17} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />

                                        {text.submitting}
                                    </>
                                ) : (
                                    <>
                                        <Upload size={17} />
                                        {text.submit}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
