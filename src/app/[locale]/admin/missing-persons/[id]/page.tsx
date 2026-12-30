
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
    UserRound,
    MapPin,
    Clock,
    ShieldCheck,
    FileText,
    Image as ImageIcon,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    XCircle,
    LockKeyhole,
    Save,
    Globe,
    Lock,
} from "lucide-react";

// =====================================
// TYPES
// =====================================

type ReportImage = {
    id: string;
    imageUrl: string;
    publicId: string;
    visibility: "PUBLIC" | "PRIVATE" | "ADMIN_ONLY";
    createdAt: string;
};

type Report = {
    id: string;
    caseType: "MISSING_PERSON" | "FOUND_PERSON";
    status: string;

    personName: string | null;
    publicName: string | null;
    nickname: string | null;

    age: number | null;
    ageIsApproximate: boolean;
    gender: string | null;
    height: string | null;

    physicalDescription: string | null;
    distinguishingMarks: string | null;
    clothingDescription: string | null;

    incidentDate: string;
    incidentTime: string | null;

    division: string;
    district: string;
    upazila: string;
    union: string | null;
    village: string | null;
    lastSeenArea: string;

    circumstances: string;
    additionalInformation: string | null;

    reporterName: string;
    reporterRelationship: string;
    reporterPhone: string;
    reporterEmail: string | null;

    consentToPublish: boolean;
    consentToImage: boolean;
    privacyReviewed: boolean;

    policeReportNumber: string | null;

    adminNote: string | null;
    verifiedAt: string | null;
    verifiedById: string | null;

    userId: string;

    createdAt: string;
    updatedAt: string;

    images: ReportImage[];
};

type ApiResponse = {
    success: boolean;
    report?: Partial<Report>;
    image?: {
        id: string;
        visibility: "PUBLIC" | "ADMIN_ONLY";
    };
    error?: string;
};

// =====================================
// REUSABLE INFO COMPONENT
// =====================================

type InfoItemProps = {
    label: string;
    value: string | number | null | undefined;
    isBn: boolean;
};

function InfoItem({ label, value, isBn }: InfoItemProps) {
    const fallback = isBn ? "উল্লেখ নেই" : "Not provided";

    return (
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {label}
            </p>

            <p className="mt-2 break-words whitespace-pre-wrap text-sm font-semibold text-slate-900 dark:text-white">
                {value === null || value === undefined || value === ""
                    ? fallback
                    : String(value)}
            </p>
        </div>
    );
}

// =====================================
// REUSABLE SECTION COMPONENT
// =====================================

type SectionProps = {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
};

function Section({ title, icon, children }: SectionProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    {icon}
                </div>

                <h2 className="font-bold text-slate-900 dark:text-white">
                    {title}
                </h2>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
                {children}
            </div>
        </section>
    );
}

// =====================================
// MAIN PAGE
// =====================================

export default function AdminMissingPersonDetailsPage() {
    const locale = useLocale();
    const params = useParams<{ id: string }>();

    const isBn = locale === "bn";
    const id = params.id;

    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Review states
    const [reviewStatus, setReviewStatus] = useState("PENDING");
    const [reviewPrivacy, setReviewPrivacy] = useState(false);
    const [reviewNote, setReviewNote] = useState("");

    const [savingReview, setSavingReview] = useState(false);
    const [reviewMessage, setReviewMessage] = useState("");
    const [reviewError, setReviewError] = useState("");

    // Image visibility states
    const [savingImageId, setSavingImageId] = useState<string | null>(null);
    const [imageVisibilityMessage, setImageVisibilityMessage] = useState("");
    const [imageVisibilityError, setImageVisibilityError] = useState("");

    // =====================================
    // TRANSLATIONS
    // =====================================

    const text = {
        back: isBn ? "রিপোর্ট তালিকায় ফিরে যান" : "Back to Reports",

        title: isBn ? "রিপোর্টের বিস্তারিত" : "Report Details",

        subtitle: isBn
            ? "রিপোর্টের সম্পূর্ণ তথ্য পর্যালোচনা করুন।"
            : "Review complete report information.",

        loading: isBn ? "তথ্য লোড হচ্ছে..." : "Loading details...",

        retry: isBn ? "আবার চেষ্টা করুন" : "Try Again",

        person: isBn ? "ব্যক্তির তথ্য" : "Person Information",

        location: isBn ? "ঘটনার স্থান" : "Incident Location",

        incident: isBn ? "ঘটনার বিবরণ" : "Incident Information",

        reporter: isBn
            ? "রিপোর্টকারীর তথ্য (Private)"
            : "Reporter Information (Private)",

        privacy: isBn ? "প্রাইভেসি ও সম্মতি" : "Privacy & Consent",

        images: isBn ? "সংযুক্ত ছবি" : "Attached Images",

        admin: isBn ? "অ্যাডমিন তথ্য" : "Admin Information",

        name: isBn ? "নাম" : "Name",

        publicName: isBn ? "প্রকাশিত নাম" : "Public Name",

        nickname: isBn ? "ডাকনাম" : "Nickname",

        age: isBn ? "বয়স" : "Age",

        gender: isBn ? "লিঙ্গ" : "Gender",

        height: isBn ? "উচ্চতা" : "Height",

        physical: isBn ? "শারীরিক বর্ণনা" : "Physical Description",

        marks: isBn ? "বিশেষ চিহ্ন" : "Distinguishing Marks",

        clothing: isBn ? "পোশাকের বিবরণ" : "Clothing Description",

        division: isBn ? "বিভাগ" : "Division",

        district: isBn ? "জেলা" : "District",

        upazila: isBn ? "উপজেলা" : "Upazila",

        union: isBn ? "ইউনিয়ন" : "Union",

        village: isBn ? "গ্রাম" : "Village",

        area: isBn ? "সর্বশেষ দেখা স্থান" : "Last Seen Area",

        date: isBn ? "ঘটনার তারিখ" : "Incident Date",

        time: isBn ? "সময়" : "Time",

        circumstances: isBn ? "ঘটনার পরিস্থিতি" : "Circumstances",

        additional: isBn ? "অতিরিক্ত তথ্য" : "Additional Information",

        reporterName: isBn ? "রিপোর্টকারীর নাম" : "Reporter Name",

        relationship: isBn ? "সম্পর্ক" : "Relationship",

        phone: isBn ? "ফোন নম্বর" : "Phone Number",

        email: isBn ? "ইমেইল" : "Email",

        consentPublish: isBn ? "প্রকাশের সম্মতি" : "Publication Consent",

        consentImage: isBn ? "ছবি প্রকাশের সম্মতি" : "Image Consent",

        reviewed: isBn ? "প্রাইভেসি পর্যালোচনা" : "Privacy Reviewed",

        police: isBn ? "পুলিশ রিপোর্ট নম্বর" : "Police Report Number",

        adminNote: isBn ? "অ্যাডমিন নোট" : "Admin Note",

        verifiedAt: isBn ? "ভেরিফিকেশনের তারিখ" : "Verified At",

        submitted: isBn ? "জমা দেওয়ার তারিখ" : "Submitted At",

        updated: isBn ? "সর্বশেষ আপডেট" : "Last Updated",

        yes: isBn ? "হ্যাঁ" : "Yes",

        no: isBn ? "না" : "No",

        notProvided: isBn ? "উল্লেখ নেই" : "Not provided",

        public: isBn ? "সর্বসাধারণের জন্য" : "Public",

        private: isBn ? "ব্যক্তিগত" : "Private",

        adminOnly: isBn ? "শুধু অ্যাডমিন" : "Admin Only",

        noImages: isBn
            ? "কোনো ছবি সংযুক্ত নেই।"
            : "No images attached.",

        approximate: isBn ? "(আনুমানিক)" : "(Approximate)",

        reviewPanel: isBn
            ? "রিপোর্ট রিভিউ ও সিদ্ধান্ত"
            : "Report Review & Decision",

        reviewStatus: isBn
            ? "রিপোর্টের স্ট্যাটাস"
            : "Report Status",

        reviewPrivacy: isBn
            ? "প্রাইভেসি পর্যালোচনা সম্পন্ন"
            : "Privacy Review Completed",

        reviewNoteLabel: isBn
            ? "অ্যাডমিন নোট"
            : "Admin Note",

        reviewNotePlaceholder: isBn
            ? "রিপোর্ট সম্পর্কে প্রয়োজনীয় নোট লিখুন..."
            : "Write an admin note...",

        saveReview: isBn
            ? "পরিবর্তন সংরক্ষণ করুন"
            : "Save Changes",

        saving: isBn ? "সংরক্ষণ হচ্ছে..." : "Saving...",

        saveSuccess: isBn
            ? "রিভিউ সফলভাবে সংরক্ষিত হয়েছে।"
            : "Review saved successfully.",

        saveError: isBn
            ? "রিভিউ সংরক্ষণ করা যায়নি।"
            : "Failed to save review.",

        makePublic: isBn
            ? "Public করুন"
            : "Make Public",

        makeAdminOnly: isBn
            ? "Admin Only করুন"
            : "Make Admin Only",

        imageUpdated: isBn
            ? "ছবির Visibility সফলভাবে পরিবর্তন হয়েছে।"
            : "Image visibility updated successfully.",

        imageUpdateError: isBn
            ? "ছবির Visibility পরিবর্তন করা যায়নি।"
            : "Failed to update image visibility.",

        imageRules: isBn
            ? "ছবি Public করতে রিপোর্ট Verified/Found হতে হবে এবং প্রকাশ ও ছবি ব্যবহারের সম্মতি ও Privacy Review সম্পন্ন থাকতে হবে।"
            : "To publish an image, the report must be Verified/Found, both publication and image consent must be granted, and privacy review must be completed.",
    };

    // =====================================
    // STATUS LABELS
    // =====================================

    const statusLabels: Record<string, string> = {
        PENDING: isBn ? "অপেক্ষমাণ" : "Pending",

        UNDER_REVIEW: isBn ? "পর্যালোচনায়" : "Under Review",

        VERIFIED: isBn ? "ভেরিফাইড" : "Verified",

        FOUND: isBn ? "পাওয়া গেছে" : "Found",

        CLOSED: isBn ? "বন্ধ" : "Closed",

        REJECTED: isBn ? "বাতিল" : "Rejected",
    };

    // =====================================
    // DATE FORMAT
    // =====================================

    const formatDate = (value: string | null) => {
        if (!value) return text.notProvided;

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return text.notProvided;
        }

        return new Intl.DateTimeFormat(
            isBn ? "bn-BD" : "en-US",
            {
                dateStyle: "medium",
                timeStyle: "short",
            }
        ).format(date);
    };

    // =====================================
    // FETCH DETAILS
    // =====================================

    const fetchDetails = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/admin/missing-persons/${encodeURIComponent(id)}`,
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            const data: ApiResponse = await response.json();

            if (!response.ok || !data.success || !data.report) {
                throw new Error(
                    data.error || "Failed to load report."
                );
            }

            const loadedReport = data.report as Report;

            setReport(loadedReport);

            setReviewStatus(loadedReport.status);

            setReviewPrivacy(loadedReport.privacyReviewed);

            setReviewNote(loadedReport.adminNote || "");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchDetails();
        }
    }, [id, fetchDetails]);

    // =====================================
    // SAVE ADMIN REVIEW
    // =====================================

    const saveReview = async () => {
        if (!report || savingReview) return;

        try {
            setSavingReview(true);

            setReviewMessage("");
            setReviewError("");

            const response = await fetch(
                `/api/admin/missing-persons/${encodeURIComponent(id)}/review`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        status: reviewStatus,
                        privacyReviewed: reviewPrivacy,
                        adminNote: reviewNote,
                    }),
                }
            );

            const data: ApiResponse = await response.json();

            if (!response.ok || !data.success || !data.report) {
                throw new Error(
                    data.error || text.saveError
                );
            }

            // গুরুত্বপূর্ণ: Partial API response দিয়ে পুরো report replace করা যাবে না।
            setReport((current) =>
                current
                    ? {
                        ...current,
                        ...data.report,
                    }
                    : current
            );

            if (data.report.status) {
                setReviewStatus(data.report.status);
            }

            if (typeof data.report.privacyReviewed === "boolean") {
                setReviewPrivacy(data.report.privacyReviewed);
            }

            if (data.report.adminNote !== undefined) {
                setReviewNote(data.report.adminNote || "");
            }

            setReviewMessage(text.saveSuccess);
        } catch (err) {
            setReviewError(
                err instanceof Error
                    ? err.message
                    : text.saveError
            );
        } finally {
            setSavingReview(false);
        }
    };

    // =====================================
    // UPDATE IMAGE VISIBILITY
    // =====================================

    const updateImageVisibility = async (
        imageId: string,
        visibility: "PUBLIC" | "ADMIN_ONLY"
    ) => {
        if (!report || savingImageId) return;

        try {
            setSavingImageId(imageId);

            setImageVisibilityMessage("");
            setImageVisibilityError("");

            const response = await fetch(
                `/api/admin/missing-persons/${encodeURIComponent(id)}/images/${encodeURIComponent(imageId)}/visibility`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        visibility,
                    }),
                }
            );

            const data: ApiResponse = await response.json();

            if (!response.ok || !data.success || !data.image) {
                throw new Error(
                    data.error || text.imageUpdateError
                );
            }

            setReport((current) => {
                if (!current) return current;

                return {
                    ...current,

                    images: (current.images ?? []).map((image) =>
                        image.id === imageId
                            ? {
                                ...image,
                                visibility: data.image!.visibility,
                            }
                            : image
                    ),
                };
            });

            setImageVisibilityMessage(text.imageUpdated);
        } catch (err) {
            setImageVisibilityError(
                err instanceof Error
                    ? err.message
                    : text.imageUpdateError
            );
        } finally {
            setSavingImageId(null);
        }
    };

    // =====================================
    // IMAGE VISIBILITY LABEL
    // =====================================

    const getVisibilityLabel = (visibility: string) => {
        if (visibility === "PUBLIC") return text.public;

        if (visibility === "PRIVATE") return text.private;

        return text.adminOnly;
    };

    // =====================================
    // STATUS STYLE
    // =====================================

    const getStatusStyle = (status: string) => {
        if (status === "VERIFIED") {
            return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";
        }

        if (status === "FOUND") {
            return "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300";
        }

        if (status === "REJECTED") {
            return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300";
        }

        return "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
    };

    // =====================================
    // PAGE
    // =====================================

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl space-y-6">

                {/* Back Button */}

                <Link
                    href={`/${locale}/admin/missing-persons`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600 dark:text-slate-300"
                >
                    <ArrowLeft size={18} />
                    {text.back}
                </Link>

                {/* Page Header */}

                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                        {text.title}
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {text.subtitle}
                    </p>
                </div>

                {/* Loading / Error */}

                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-20 text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                        <RefreshCw
                            size={30}
                            className="animate-spin text-emerald-600"
                        />

                        <p className="text-sm">
                            {text.loading}
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
                        <AlertCircle
                            className="mx-auto mb-3 text-red-600"
                            size={32}
                        />

                        <p className="text-sm text-red-700 dark:text-red-300">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={fetchDetails}
                            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            {text.retry}
                        </button>
                    </div>
                ) : report ? (
                    <>

                        {/* Report Header */}

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                                            {report.caseType === "MISSING_PERSON"
                                                ? (isBn ? "নিখোঁজ ব্যক্তি" : "Missing Person")
                                                : (isBn ? "পাওয়া ব্যক্তি" : "Found Person")}
                                        </span>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(report.status)}`}>
                                            {statusLabels[report.status] || report.status}
                                        </span>
                                    </div>

                                    <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                                        {report.publicName ||
                                            report.personName ||
                                            report.nickname ||
                                            text.notProvided}
                                    </h2>

                                    <p className="mt-1 break-all text-xs text-slate-400">
                                        ID: {report.id}
                                    </p>
                                </div>

                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {text.submitted}: {formatDate(report.createdAt)}
                                </div>
                            </div>
                        </div>

                        {/* Person Information */}

                        <Section
                            title={text.person}
                            icon={<UserRound size={20} />}
                        >
                            <InfoItem label={text.name} value={report.personName} isBn={isBn} />

                            <InfoItem label={text.publicName} value={report.publicName} isBn={isBn} />

                            <InfoItem label={text.nickname} value={report.nickname} isBn={isBn} />

                            <InfoItem
                                label={text.age}
                                value={
                                    report.age === null
                                        ? null
                                        : `${report.age}${report.ageIsApproximate ? ` ${text.approximate}` : ""}`
                                }
                                isBn={isBn}
                            />

                            <InfoItem label={text.gender} value={report.gender} isBn={isBn} />

                            <InfoItem label={text.height} value={report.height} isBn={isBn} />

                            <InfoItem label={text.physical} value={report.physicalDescription} isBn={isBn} />

                            <InfoItem label={text.marks} value={report.distinguishingMarks} isBn={isBn} />

                            <InfoItem label={text.clothing} value={report.clothingDescription} isBn={isBn} />
                        </Section>

                        {/* Location */}

                        <Section
                            title={text.location}
                            icon={<MapPin size={20} />}
                        >
                            <InfoItem label={text.division} value={report.division} isBn={isBn} />

                            <InfoItem label={text.district} value={report.district} isBn={isBn} />

                            <InfoItem label={text.upazila} value={report.upazila} isBn={isBn} />

                            <InfoItem label={text.union} value={report.union} isBn={isBn} />

                            <InfoItem label={text.village} value={report.village} isBn={isBn} />

                            <InfoItem label={text.area} value={report.lastSeenArea} isBn={isBn} />
                        </Section>

                        {/* Incident */}

                        <Section
                            title={text.incident}
                            icon={<Clock size={20} />}
                        >
                            <InfoItem
                                label={text.date}
                                value={formatDate(report.incidentDate)}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.time}
                                value={report.incidentTime}
                                isBn={isBn}
                            />

                            <div className="sm:col-span-2">
                                <InfoItem
                                    label={text.circumstances}
                                    value={report.circumstances}
                                    isBn={isBn}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <InfoItem
                                    label={text.additional}
                                    value={report.additionalInformation}
                                    isBn={isBn}
                                />
                            </div>
                        </Section>

                        {/* Reporter Private Information */}

                        <Section
                            title={text.reporter}
                            icon={<LockKeyhole size={20} />}
                        >
                            <InfoItem label={text.reporterName} value={report.reporterName} isBn={isBn} />

                            <InfoItem label={text.relationship} value={report.reporterRelationship} isBn={isBn} />

                            <InfoItem label={text.phone} value={report.reporterPhone} isBn={isBn} />

                            <InfoItem label={text.email} value={report.reporterEmail} isBn={isBn} />
                        </Section>

                        {/* Privacy */}

                        <Section
                            title={text.privacy}
                            icon={<ShieldCheck size={20} />}
                        >
                            <InfoItem
                                label={text.consentPublish}
                                value={report.consentToPublish ? text.yes : text.no}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.consentImage}
                                value={report.consentToImage ? text.yes : text.no}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.reviewed}
                                value={report.privacyReviewed ? text.yes : text.no}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.police}
                                value={report.policeReportNumber}
                                isBn={isBn}
                            />
                        </Section>

                        {/* Images & Visibility Controls */}

                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                                    <ImageIcon size={20} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900 dark:text-white">
                                        {text.images} ({report.images?.length ?? 0})
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {text.imageRules}
                                    </p>
                                </div>
                            </div>

                            {imageVisibilityMessage && (
                                <div
                                    role="status"
                                    className="mx-5 mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
                                >
                                    <CheckCircle2 size={18} />
                                    {imageVisibilityMessage}
                                </div>
                            )}

                            {imageVisibilityError && (
                                <div
                                    role="alert"
                                    className="mx-5 mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
                                >
                                    <AlertCircle size={18} />
                                    {imageVisibilityError}
                                </div>
                            )}

                            {(report.images ?? []).length === 0 ? (
                                <p className="p-8 text-center text-sm text-slate-500">
                                    {text.noImages}
                                </p>
                            ) : (
                                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {(report.images ?? []).map((image) => (
                                        <div
                                            key={image.id}
                                            className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                                        >
                                            <img
                                                src={`/api/admin/missing-persons/${encodeURIComponent(id)}/images/${encodeURIComponent(image.id)}`}
                                                alt="Missing person report"
                                                loading="lazy"
                                                className="h-56 w-full rounded-xl object-cover"
                                            />

                                            <div className="space-y-3 p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                                        {getVisibilityLabel(image.visibility)}
                                                    </span>

                                                    <span className="text-xs text-slate-400">
                                                        {formatDate(image.createdAt)}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateImageVisibility(image.id, "ADMIN_ONLY")
                                                        }
                                                        disabled={
                                                            savingImageId !== null ||
                                                            image.visibility === "ADMIN_ONLY"
                                                        }
                                                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                                                    >
                                                        {savingImageId === image.id ? (
                                                            <RefreshCw size={14} className="animate-spin" />
                                                        ) : (
                                                            <Lock size={14} />
                                                        )}

                                                        {text.makeAdminOnly}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateImageVisibility(image.id, "PUBLIC")
                                                        }
                                                        disabled={
                                                            savingImageId !== null ||
                                                            image.visibility === "PUBLIC"
                                                        }
                                                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {savingImageId === image.id ? (
                                                            <RefreshCw size={14} className="animate-spin" />
                                                        ) : (
                                                            <Globe size={14} />
                                                        )}

                                                        {text.makePublic}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* ADMIN REVIEW PANEL */}

                        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm dark:border-emerald-900/60 dark:bg-slate-900">
                            <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50/70 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900 dark:text-white">
                                        {text.reviewPanel}
                                    </h2>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {isBn
                                            ? "রিপোর্ট যাচাই করে প্রয়োজনীয় সিদ্ধান্ত নিন।"
                                            : "Review the report and update its decision."}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-5 p-5">

                                {/* Status */}

                                <div>
                                    <label
                                        htmlFor="review-status"
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                    >
                                        {text.reviewStatus}
                                    </label>

                                    <select
                                        id="review-status"
                                        value={reviewStatus}
                                        onChange={(event) =>
                                            setReviewStatus(event.target.value)
                                        }
                                        disabled={savingReview}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    >
                                        <option value="PENDING">
                                            {statusLabels.PENDING}
                                        </option>

                                        <option value="UNDER_REVIEW">
                                            {statusLabels.UNDER_REVIEW}
                                        </option>

                                        <option value="VERIFIED">
                                            {statusLabels.VERIFIED}
                                        </option>

                                        <option value="FOUND">
                                            {statusLabels.FOUND}
                                        </option>

                                        <option value="CLOSED">
                                            {statusLabels.CLOSED}
                                        </option>

                                        <option value="REJECTED">
                                            {statusLabels.REJECTED}
                                        </option>
                                    </select>
                                </div>

                                {/* Privacy Review */}

                                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={reviewPrivacy}
                                        onChange={(event) =>
                                            setReviewPrivacy(event.target.checked)
                                        }
                                        disabled={savingReview}
                                        className="mt-1 h-4 w-4 accent-emerald-600"
                                    />

                                    <span>
                                        <span className="block text-sm font-semibold text-slate-800 dark:text-white">
                                            {text.reviewPrivacy}
                                        </span>

                                        <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                                            {isBn
                                                ? "প্রকাশের আগে ব্যক্তিগত তথ্য ও সম্মতি যাচাই করুন।"
                                                : "Check personal information and consent before publication."}
                                        </span>
                                    </span>
                                </label>

                                {/* Admin Note */}

                                <div>
                                    <label
                                        htmlFor="review-note"
                                        className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                                    >
                                        {text.reviewNoteLabel}
                                    </label>

                                    <textarea
                                        id="review-note"
                                        rows={5}
                                        maxLength={5000}
                                        value={reviewNote}
                                        onChange={(event) =>
                                            setReviewNote(event.target.value)
                                        }
                                        disabled={savingReview}
                                        placeholder={text.reviewNotePlaceholder}
                                        className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    />

                                    <p className="mt-1 text-right text-xs text-slate-400">
                                        {reviewNote.length}/5000
                                    </p>
                                </div>

                                {/* Success */}

                                {reviewMessage && (
                                    <div
                                        role="status"
                                        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
                                    >
                                        <CheckCircle2 size={18} />
                                        {reviewMessage}
                                    </div>
                                )}

                                {/* Error */}

                                {reviewError && (
                                    <div
                                        role="alert"
                                        className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
                                    >
                                        <AlertCircle size={18} />
                                        {reviewError}
                                    </div>
                                )}

                                {/* Save Button */}

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={saveReview}
                                        disabled={savingReview}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingReview ? (
                                            <RefreshCw
                                                size={17}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Save size={17} />
                                        )}

                                        {savingReview
                                            ? text.saving
                                            : text.saveReview}
                                    </button>
                                </div>
                            </div>
                        </section>

                        {/* Admin Information */}

                        <Section
                            title={text.admin}
                            icon={<FileText size={20} />}
                        >
                            <div className="sm:col-span-2">
                                <InfoItem
                                    label={text.adminNote}
                                    value={report.adminNote}
                                    isBn={isBn}
                                />
                            </div>

                            <InfoItem
                                label={text.verifiedAt}
                                value={formatDate(report.verifiedAt)}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.submitted}
                                value={formatDate(report.createdAt)}
                                isBn={isBn}
                            />

                            <InfoItem
                                label={text.updated}
                                value={formatDate(report.updatedAt)}
                                isBn={isBn}
                            />

                            <InfoItem
                                label="User ID"
                                value={report.userId}
                                isBn={isBn}
                            />

                            <InfoItem
                                label="Verified By ID"
                                value={report.verifiedById}
                                isBn={isBn}
                            />
                        </Section>

                        {/* Privacy Status */}

                        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            {report.privacyReviewed ? (
                                <CheckCircle2
                                    className="text-emerald-600"
                                    size={20}
                                />
                            ) : (
                                <XCircle
                                    className="text-amber-600"
                                    size={20}
                                />
                            )}

                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                {text.reviewed}:{" "}
                                {report.privacyReviewed ? text.yes : text.no}
                            </span>
                        </div>
                    </>
                ) : null}
            </div>
        </main>
    );
}
