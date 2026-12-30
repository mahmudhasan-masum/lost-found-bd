import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    MessageCircle,
    ShieldCheck,
    HeartHandshake,
    Pencil,
    ArrowLeft,
    CircleCheck,
    CircleAlert,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect(`/${locale}/login`);
    }

    // Profile না থাকলে তৈরি হবে, থাকলে আগের তথ্যই থাকবে।
    const profile = await prisma.profile.upsert({
        where: {
            userId: session.user.id,
        },
        update: {},
        create: {
            userId: session.user.id,
        },
        include: {
            user: true,
        },
    });

    const user = profile.user;
    const hasPhone = Boolean(user.phoneNumber);
    const phoneVerified = user.phoneNumberVerified;

    const address = [
        profile.village,
        profile.union,
        profile.upazila,
        profile.district,
        profile.division,
    ]
        .filter(Boolean)
        .join(", ");

    const fields = [
        {
            icon: Mail,
            label: bn ? "ইমেইল ঠিকানা" : "Email Address",
            value: user.email,
        },
        {
            icon: Phone,
            label: bn ? "ফোন নম্বর" : "Phone Number",
            value: user.phoneNumber || (bn ? "যোগ করা হয়নি" : "Not Added"),
        },
        {
            icon: MessageCircle,
            label: bn ? "WhatsApp নম্বর" : "WhatsApp Number",
            value:
                profile.whatsappNumber ||
                (bn ? "যোগ করা হয়নি" : "Not Added"),
        },
        {
            icon: MapPin,
            label: bn ? "ঠিকানা" : "Address",
            value: address || (bn ? "যোগ করা হয়নি" : "Not Added"),
        },
    ];

    return (
        <main className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border bg-card">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                    <Link href={`/${locale}`} className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                            <HeartHandshake size={21} />
                        </div>

                        <span className="font-extrabold">
                            Lost & Found BD
                        </span>
                    </Link>

                    <Link
                        href={`/${locale}`}
                        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
                    >
                        <ArrowLeft size={17} />
                        {bn ? "হোম" : "Home"}
                    </Link>
                </div>
            </header>

            <section className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
                <div className="mb-8">
                    <p className="text-sm font-bold text-primary">
                        {bn ? "আপনার অ্যাকাউন্ট" : "YOUR ACCOUNT"}
                    </p>

                    <h1 className="mt-2 text-3xl font-black">
                        {bn ? "আমার প্রোফাইল" : "My Profile"}
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {bn
                            ? "আপনার ব্যক্তিগত তথ্য ও যোগাযোগের বিবরণ দেখুন।"
                            : "View your personal information and contact details."}
                    </p>
                </div>

                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                    <div className="h-32 bg-gradient-to-r from-emerald-700 to-green-500" />

                    <div className="px-5 pb-7 sm:px-8">
                        <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
                            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                {profile.avatarUrl || user.image ? (
                                    <img
                                        src={profile.avatarUrl || user.image || ""}
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <UserRound size={48} />
                                )}
                            </div>

                            <Link
                                href={`/${locale}/profile/edit`}
                                className="mb-2 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
                            >
                                <Pencil size={16} />
                                {bn ? "প্রোফাইল সম্পাদনা" : "Edit Profile"}
                            </Link>
                        </div>

                        <div className="mt-5">
                            <h2 className="text-2xl font-extrabold">
                                {user.name}
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {user.email}
                            </p>

                            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-600">
                                <ShieldCheck size={15} />
                                {bn ? "রেজিস্টার্ড সদস্য" : "Registered Member"}
                            </div>
                        </div>

                        <div className="mt-9">
                            <h3 className="mb-5 text-lg font-extrabold">
                                {bn ? "ব্যক্তিগত তথ্য" : "Personal Information"}
                            </h3>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {fields.map((field) => {
                                    const Icon = field.icon;
                                    const isPhone = field.icon === Phone;

                                    return (
                                        <div
                                            key={field.label}
                                            className="rounded-2xl border border-border bg-background p-5"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                    <Icon size={19} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="text-xs text-muted-foreground">
                                                        {field.label}
                                                    </p>

                                                    <p className="mt-1 break-words text-sm font-bold">
                                                        {field.value}
                                                    </p>

                                                    {isPhone && hasPhone && (
                                                        <div
                                                            className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${phoneVerified
                                                                    ? "bg-emerald-500/10 text-emerald-600"
                                                                    : "bg-amber-500/10 text-amber-600"
                                                                }`}
                                                        >
                                                            {phoneVerified ? (
                                                                <CircleCheck size={13} />
                                                            ) : (
                                                                <CircleAlert size={13} />
                                                            )}

                                                            {phoneVerified
                                                                ? bn
                                                                    ? "যাচাইকৃত"
                                                                    : "Verified"
                                                                : bn
                                                                    ? "যাচাই করা হয়নি"
                                                                    : "Not Verified"}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-7 rounded-2xl border border-border bg-background p-5">
                            <h3 className="font-extrabold">
                                {bn ? "আমার সম্পর্কে" : "About Me"}
                            </h3>

                            <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                {profile.bio ||
                                    (bn
                                        ? "আপনি এখনো নিজের সম্পর্কে কিছু লেখেননি।"
                                        : "You haven't added your bio yet.")}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="bg-[#064b2e] py-6 text-center text-xs text-white/70">
                © 2026 Lost & Found BD.{" "}
                {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
            </footer>
        </main>
    );
}