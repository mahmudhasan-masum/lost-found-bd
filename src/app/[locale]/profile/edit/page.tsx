import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { revalidatePath } from "next/cache";

import {
    ArrowLeft,
    HeartHandshake,
    Save,
    UserRound,
    Mail,
    Phone,
    MessageCircle,
    MapPin,
    ShieldCheck,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileAvatarUpload from "@/components/profile-avatar-upload";

async function updateProfile(formData: FormData) {
    "use server";

    const localeValue = String(formData.get("locale") || "bn");
    const locale = localeValue === "en" ? "en" : "bn";

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect(`/${locale}/login`);
    }

    const name = String(formData.get("name") || "").trim();

    const phoneNumber = String(
        formData.get("phoneNumber") || ""
    )
        .replace(/[\s-]/g, "")
        .trim();

    const bio = String(formData.get("bio") || "").trim();

    const whatsappNumber = String(
        formData.get("whatsappNumber") || ""
    )
        .replace(/[\s-]/g, "")
        .trim();

    const division = String(formData.get("division") || "").trim();
    const district = String(formData.get("district") || "").trim();
    const upazila = String(formData.get("upazila") || "").trim();
    const union = String(formData.get("union") || "").trim();
    const village = String(formData.get("village") || "").trim();
    const ward = String(formData.get("ward") || "").trim();

    const addressDetails = String(
        formData.get("addressDetails") || ""
    ).trim();

    const preferredContact = String(
        formData.get("preferredContact") || "chat"
    );

    if (!name || name.length > 100) {
        redirect(`/${locale}/profile/edit?error=name`);
    }

    if (!/^01[3-9]\d{8}$/.test(phoneNumber)) {
        redirect(`/${locale}/profile/edit?error=phone`);
    }

    if (
        whatsappNumber &&
        !/^01[3-9]\d{8}$/.test(whatsappNumber)
    ) {
        redirect(`/${locale}/profile/edit?error=whatsapp`);
    }

    if (!["chat", "phone", "whatsapp"].includes(preferredContact)) {
        redirect(`/${locale}/profile/edit?error=contact`);
    }

    if (
        bio.length > 500 ||
        addressDetails.length > 500
    ) {
        redirect(`/${locale}/profile/edit?error=length`);
    }

    const existingPhone = await prisma.user.findUnique({
        where: {
            phoneNumber,
        },
        select: {
            id: true,
        },
    });

    if (
        existingPhone &&
        existingPhone.id !== session.user.id
    ) {
        redirect(`/${locale}/profile/edit?error=phone_exists`);
    }

    const whatsappEnabled =
        formData.get("whatsappEnabled") === "on";

    const showPhoneNumber =
        formData.get("showPhoneNumber") === "on";

    const phoneChanged =
        phoneNumber !== session.user.phoneNumber;

    try {
        await prisma.$transaction([
            prisma.user.update({
                where: {
                    id: session.user.id,
                },
                data: {
                    name,
                    phoneNumber,
                    ...(phoneChanged
                        ? { phoneNumberVerified: false }
                        : {}),
                },
            }),

            prisma.profile.upsert({
                where: {
                    userId: session.user.id,
                },

                update: {
                    bio: bio || null,
                    whatsappNumber: whatsappNumber || null,
                    whatsappEnabled,
                    showPhoneNumber,
                    preferredContact,

                    division: division || null,
                    district: district || null,
                    upazila: upazila || null,
                    union: union || null,
                    village: village || null,
                    ward: ward || null,
                    addressDetails: addressDetails || null,
                },

                create: {
                    userId: session.user.id,
                    bio: bio || null,
                    whatsappNumber: whatsappNumber || null,
                    whatsappEnabled,
                    showPhoneNumber,
                    preferredContact,

                    division: division || null,
                    district: district || null,
                    upazila: upazila || null,
                    union: union || null,
                    village: village || null,
                    ward: ward || null,
                    addressDetails: addressDetails || null,
                },
            }),
        ]);
    } catch (error) {
        console.error("Profile update failed:", error);

        redirect(`/${locale}/profile/edit?error=update`);
    }

    revalidatePath(`/${locale}/profile`);
    revalidatePath(`/${locale}/profile/edit`);

    redirect(`/${locale}/profile`);
}

type Props = {
    searchParams: Promise<{
        error?: string;
    }>;
};

export default async function EditProfilePage({
    searchParams,
}: Props) {
    const locale = await getLocale();
    const bn = locale === "bn";

    const params = await searchParams;

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect(`/${locale}/login`);
    }

    const profile = await prisma.profile.findUnique({
        where: {
            userId: session.user.id,
        },
    });

    const user = session.user;

    const errorMessages: Record<string, string> = {
        name: bn
            ? "সঠিক নাম লিখুন।"
            : "Please enter a valid name.",

        phone: bn
            ? "সঠিক ১১ সংখ্যার বাংলাদেশি ফোন নম্বর লিখুন।"
            : "Enter a valid 11-digit Bangladeshi phone number.",

        phone_exists: bn
            ? "এই ফোন নম্বরটি অন্য একটি অ্যাকাউন্টে ব্যবহার করা হয়েছে।"
            : "This phone number is already used by another account.",

        whatsapp: bn
            ? "সঠিক ১১ সংখ্যার বাংলাদেশি WhatsApp নম্বর লিখুন।"
            : "Enter a valid 11-digit Bangladeshi WhatsApp number.",

        contact: bn
            ? "সঠিক যোগাযোগের মাধ্যম নির্বাচন করুন।"
            : "Please select a valid contact method.",

        length: bn
            ? "লেখার পরিমাণ নির্ধারিত সীমার মধ্যে রাখুন।"
            : "Please keep your text within the allowed length.",

        update: bn
            ? "প্রোফাইল আপডেট করা যায়নি। আবার চেষ্টা করুন।"
            : "Profile update failed. Please try again.",
    };

    const inputClass =
        "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10";

    const labelClass =
        "text-sm font-bold text-foreground";

    return (
        <main className="min-h-screen bg-background text-foreground">

            <header className="border-b border-border bg-card">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">

                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-2"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                            <HeartHandshake size={21} />
                        </div>

                        <span className="font-extrabold">
                            Lost & Found BD
                        </span>
                    </Link>

                    <Link
                        href={`/${locale}/profile`}
                        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
                    >
                        <ArrowLeft size={17} />
                        {bn ? "প্রোফাইল" : "Profile"}
                    </Link>

                </div>
            </header>

            <section className="mx-auto max-w-4xl px-4 py-10 sm:py-14">

                <div className="mb-8">
                    <p className="text-sm font-bold text-primary">
                        {bn ? "অ্যাকাউন্ট সেটিংস" : "ACCOUNT SETTINGS"}
                    </p>

                    <h1 className="mt-2 text-3xl font-black">
                        {bn ? "প্রোফাইল সম্পাদনা" : "Edit Profile"}
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {bn
                            ? "আপনার ব্যক্তিগত তথ্য এবং যোগাযোগের বিবরণ আপডেট করুন।"
                            : "Update your personal information and contact details."}
                    </p>
                </div>

                {params.error && errorMessages[params.error] && (
                    <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-600">
                        {errorMessages[params.error]}
                    </div>
                )}

                <form action={updateProfile}>

                    <input
                        type="hidden"
                        name="locale"
                        value={locale}
                    />

                    {/* Basic Information */}

                    <div className="mb-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">

                        <div className="flex items-center gap-3 border-b border-border p-5 sm:p-6">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <UserRound size={21} />
                            </div>

                            <div>
                                <h2 className="font-extrabold">
                                    {bn ? "ব্যক্তিগত তথ্য" : "Personal Information"}
                                </h2>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {bn
                                        ? "আপনার পরিচিতির তথ্য"
                                        : "Your basic identity information"}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6 p-5 sm:p-6">

                            <div className="rounded-2xl border border-border bg-background p-6">
                                <h3 className="mb-5 text-center text-sm font-bold">
                                    {bn ? "প্রোফাইল ছবি" : "Profile Picture"}
                                </h3>

                                <ProfileAvatarUpload
                                    initialImage={
                                        profile?.avatarUrl ||
                                        user.image ||
                                        null
                                    }
                                    bn={bn}
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        {bn ? "আপনার নাম" : "Full Name"}
                                    </label>

                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        maxLength={100}
                                        defaultValue={user.name}
                                        placeholder={bn ? "আপনার নাম লিখুন" : "Enter your name"}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {bn ? "ইমেইল ঠিকানা" : "Email Address"}
                                    </label>

                                    <div className="relative">
                                        <Mail
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />

                                        <input
                                            type="email"
                                            disabled
                                            value={user.email}
                                            className={`${inputClass} cursor-not-allowed pl-11 opacity-70`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        {bn ? "ফোন নম্বর" : "Phone Number"}
                                    </label>

                                    <div className="relative">
                                        <Phone
                                            size={17}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />

                                        <input
                                            name="phoneNumber"
                                            type="tel"
                                            required
                                            maxLength={11}
                                            defaultValue={user.phoneNumber || ""}
                                            placeholder="01XXXXXXXXX"
                                            className={`${inputClass} pl-11`}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {bn
                                            ? "নম্বর পরিবর্তন করলে পুনরায় যাচাই করতে হবে।"
                                            : "A changed number will need to be verified again."}
                                    </p>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        {bn ? "আমার সম্পর্কে" : "About Me"}
                                    </label>

                                    <textarea
                                        name="bio"
                                        rows={4}
                                        maxLength={500}
                                        defaultValue={profile?.bio || ""}
                                        placeholder={bn
                                            ? "নিজের সম্পর্কে কিছু লিখুন..."
                                            : "Write something about yourself..."}
                                        className={`${inputClass} resize-y`}
                                    />
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}

                    <div className="mb-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">

                        <div className="flex items-center gap-3 border-b border-border p-5 sm:p-6">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <MessageCircle size={21} />
                            </div>

                            <div>
                                <h2 className="font-extrabold">
                                    {bn ? "যোগাযোগের তথ্য" : "Contact Information"}
                                </h2>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {bn
                                        ? "অন্যরা আপনার সাথে কীভাবে যোগাযোগ করবে"
                                        : "How others can contact you"}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6 p-5 sm:p-6">

                            <div>
                                <label className={labelClass}>
                                    {bn ? "WhatsApp নম্বর" : "WhatsApp Number"}
                                </label>

                                <input
                                    name="whatsappNumber"
                                    type="tel"
                                    defaultValue={profile?.whatsappNumber || ""}
                                    placeholder="01XXXXXXXXX"
                                    maxLength={11}
                                    className={inputClass}
                                />

                                <p className="mt-2 text-xs text-muted-foreground">
                                    {bn
                                        ? "১১ সংখ্যার বাংলাদেশি নম্বর লিখুন।"
                                        : "Enter an 11-digit Bangladeshi number."}
                                </p>
                            </div>

                            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-background p-4">
                                <input
                                    name="whatsappEnabled"
                                    type="checkbox"
                                    defaultChecked={profile?.whatsappEnabled || false}
                                    className="mt-1 h-4 w-4 accent-emerald-600"
                                />

                                <span>
                                    <span className="block text-sm font-bold">
                                        {bn
                                            ? "WhatsApp যোগাযোগ চালু রাখুন"
                                            : "Enable WhatsApp Contact"}
                                    </span>

                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        {bn
                                            ? "আপনার WhatsApp নম্বর দিয়ে যোগাযোগের অনুমতি দিন।"
                                            : "Allow people to contact you through WhatsApp."}
                                    </span>
                                </span>
                            </label>

                            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-background p-4">
                                <input
                                    name="showPhoneNumber"
                                    type="checkbox"
                                    defaultChecked={profile?.showPhoneNumber || false}
                                    className="mt-1 h-4 w-4 accent-emerald-600"
                                />

                                <span>
                                    <span className="block text-sm font-bold">
                                        {bn
                                            ? "আমার ফোন নম্বর Public করুন"
                                            : "Make My Phone Number Public"}
                                    </span>

                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        {bn
                                            ? "চালু করলে আপনার ফোন নম্বর অন্যরা দেখতে পারবে।"
                                            : "When enabled, other users can see your phone number."}
                                    </span>
                                </span>
                            </label>

                            <div>
                                <label className={labelClass}>
                                    {bn
                                        ? "পছন্দের যোগাযোগের মাধ্যম"
                                        : "Preferred Contact Method"}
                                </label>

                                <select
                                    name="preferredContact"
                                    defaultValue={profile?.preferredContact || "chat"}
                                    className={inputClass}
                                >
                                    <option value="chat">
                                        Website Chat
                                    </option>

                                    <option value="phone">
                                        {bn ? "ফোন কল" : "Phone Call"}
                                    </option>

                                    <option value="whatsapp">
                                        WhatsApp
                                    </option>
                                </select>
                            </div>

                        </div>
                    </div>

                    {/* Address Information */}

                    <div className="mb-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">

                        <div className="flex items-center gap-3 border-b border-border p-5 sm:p-6">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <MapPin size={21} />
                            </div>

                            <div>
                                <h2 className="font-extrabold">
                                    {bn ? "ঠিকানার তথ্য" : "Address Information"}
                                </h2>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {bn
                                        ? "আপনার বর্তমান ঠিকানা"
                                        : "Your current address"}
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">

                            {[
                                {
                                    name: "division",
                                    label: bn ? "বিভাগ" : "Division",
                                    value: profile?.division,
                                    placeholder: bn ? "বিভাগের নাম" : "Division name",
                                },
                                {
                                    name: "district",
                                    label: bn ? "জেলা" : "District",
                                    value: profile?.district,
                                    placeholder: bn ? "জেলার নাম" : "District name",
                                },
                                {
                                    name: "upazila",
                                    label: bn ? "উপজেলা" : "Upazila",
                                    value: profile?.upazila,
                                    placeholder: bn ? "উপজেলার নাম" : "Upazila name",
                                },
                                {
                                    name: "union",
                                    label: bn ? "ইউনিয়ন" : "Union",
                                    value: profile?.union,
                                    placeholder: bn ? "ইউনিয়নের নাম" : "Union name",
                                },
                                {
                                    name: "village",
                                    label: bn ? "গ্রাম" : "Village",
                                    value: profile?.village,
                                    placeholder: bn ? "গ্রামের নাম" : "Village name",
                                },
                                {
                                    name: "ward",
                                    label: bn ? "ওয়ার্ড নম্বর" : "Ward Number",
                                    value: profile?.ward,
                                    placeholder: bn ? "যেমন: ৫ নম্বর" : "Example: Ward 5",
                                },
                            ].map((field) => (
                                <div key={field.name}>
                                    <label className={labelClass}>
                                        {field.label}
                                    </label>

                                    <input
                                        name={field.name}
                                        type="text"
                                        maxLength={150}
                                        defaultValue={field.value || ""}
                                        placeholder={field.placeholder}
                                        className={inputClass}
                                    />
                                </div>
                            ))}

                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    {bn ? "বিস্তারিত ঠিকানা" : "Detailed Address"}
                                </label>

                                <textarea
                                    name="addressDetails"
                                    rows={3}
                                    maxLength={500}
                                    defaultValue={profile?.addressDetails || ""}
                                    placeholder={bn
                                        ? "বাজার, রাস্তা বা পরিচিত স্থানের নাম লিখুন..."
                                        : "Enter market, road or nearby landmark..."}
                                    className={`${inputClass} resize-y`}
                                />
                            </div>

                        </div>
                    </div>

                    {/* Privacy Notice */}

                    <div className="mb-7 flex gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                        <ShieldCheck
                            size={22}
                            className="shrink-0 text-primary"
                        />

                        <p className="text-xs leading-6 text-muted-foreground">
                            {bn
                                ? "আপনার ব্যক্তিগত তথ্যের নিরাপত্তা গুরুত্বপূর্ণ। ফোন নম্বর Public না করলে সেটি অন্যদের দেখানো উচিত নয়। নতুন ফোন নম্বর পরিবর্তন করলে সেটি পুনরায় যাচাই করতে হবে।"
                                : "Your privacy matters. Keep your phone number private unless you want others to see it. A changed phone number must be verified again."}
                        </p>
                    </div>

                    {/* Buttons */}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                        <Link
                            href={`/${locale}/profile`}
                            className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 text-sm font-bold transition hover:bg-accent"
                        >
                            {bn ? "বাতিল করুন" : "Cancel"}
                        </Link>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                        >
                            <Save size={17} />
                            {bn ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes"}
                        </button>

                    </div>

                </form>
            </section>

            <footer className="bg-[#064b2e] py-6 text-center text-xs text-white/70">
                © 2026 Lost & Found BD.{" "}
                {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
            </footer>

        </main>
    );
}