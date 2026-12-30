import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 5;
const MAX_REWARD_AMOUNT = 50000;
const MAX_REWARD_TEXT_LENGTH = 1000;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function verifyImageSignature(buffer: Buffer, type: string) {
    if (type === "image/jpeg") {
        return (
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        );
    }

    if (type === "image/png") {
        return (
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([
                    0x89, 0x50, 0x4e, 0x47,
                    0x0d, 0x0a, 0x1a, 0x0a,
                ])
            )
        );
    }

    if (type === "image/webp") {
        return (
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
}

async function uploadImage(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());

    if (buffer.length > MAX_FILE_SIZE) {
        throw new Error("প্রতিটি ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।");
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error("শুধু JPG, PNG এবং WebP ছবি দেওয়া যাবে।");
    }

    if (!verifyImageSignature(buffer, file.type)) {
        throw new Error("ছবির ফাইল সঠিক নয়।");
    }

    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    folder: "lost-found-bd/reports",
                    resource_type: "image",
                    transformation: [
                        {
                            width: 1200,
                            height: 1200,
                            crop: "limit",
                            quality: "auto",
                            fetch_format: "auto",
                        },
                    ],
                },
                (error, result) => {
                    if (error || !result?.secure_url) {
                        reject(new Error("ছবি আপলোড করা যায়নি।"));
                        return;
                    }

                    resolve(result.secure_url);
                }
            )
            .end(buffer);
    });
}

function clean(value: FormDataEntryValue | null) {
    return typeof value === "string" ? value.trim() : "";
}

function normalizePhoneNumber(value: string) {
    return value.replace(/[\s()-]/g, "");
}

function isValidPhoneNumber(value: string) {
    return /^\+?\d{10,15}$/.test(value);
}

function getPublicId(url: string): string | null {
    try {
        const uploadedUrl = new URL(url);
        const uploadPath = uploadedUrl.pathname;
        const uploadIndex = uploadPath.indexOf("/image/upload/");

        if (uploadIndex === -1) {
            return null;
        }

        const afterUpload = uploadPath
            .slice(uploadIndex + "/image/upload/".length)
            .replace(/^v\d+\//, "");

        const publicId = afterUpload.replace(/\.[^/.]+$/, "");

        return publicId.startsWith("lost-found-bd/reports/")
            ? publicId
            : null;
    } catch {
        return null;
    }
}

export async function POST(request: NextRequest) {
    const uploadedPublicIds: string[] = [];

    try {
        // 1. Authentication
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: "রিপোর্ট দিতে আগে লগইন করুন।" },
                { status: 401 }
            );
        }

        // 2. Read form data
        const formData = await request.formData();

        const title = clean(formData.get("title"));
        const category = clean(formData.get("category"));
        const description = clean(formData.get("description"));
        const incidentDate = clean(formData.get("incidentDate"));

        const division = clean(formData.get("division"));
        const district = clean(formData.get("district"));
        const upazila = clean(formData.get("upazila"));
        const union = clean(formData.get("union"));
        const village = clean(formData.get("village"));
        const ward = clean(formData.get("ward"));
        const address = clean(formData.get("address"));

        const type = clean(formData.get("type"));

        // 3. Contact Number - Per Report
        const contactNumber = normalizePhoneNumber(
            clean(formData.get("contactNumber"))
        );

        if (
            !contactNumber ||
            !isValidPhoneNumber(contactNumber)
        ) {
            return NextResponse.json(
                { error: "সঠিক Contact Number দিন।" },
                { status: 400 }
            );
        }

        // 4. WhatsApp Information - Profile
        const whatsappNumber = normalizePhoneNumber(
            clean(formData.get("whatsappNumber"))
        );

        const whatsappEnabledValue = clean(
            formData.get("whatsappEnabled")
        );

        if (
            whatsappEnabledValue !== "true" &&
            whatsappEnabledValue !== "false"
        ) {
            return NextResponse.json(
                { error: "WhatsApp সেটিংস সঠিক নয়।" },
                { status: 400 }
            );
        }

        const whatsappEnabled =
            whatsappEnabledValue === "true";

        if (
            whatsappNumber.length > 20 ||
            (
                whatsappNumber &&
                !isValidPhoneNumber(whatsappNumber)
            )
        ) {
            return NextResponse.json(
                { error: "সঠিক WhatsApp নম্বর দিন।" },
                { status: 400 }
            );
        }

        if (whatsappEnabled && !whatsappNumber) {
            return NextResponse.json(
                { error: "WhatsApp চালু করতে নম্বর দিতে হবে।" },
                { status: 400 }
            );
        }

        // 5. Validate report type
        if (type !== "LOST" && type !== "FOUND") {
            return NextResponse.json(
                { error: "রিপোর্টের ধরন সঠিক নয়।" },
                { status: 400 }
            );
        }

        // 6. Validate text fields
        if (
            title.length < 2 ||
            title.length > 120 ||
            !category ||
            category.length > 100 ||
            description.length < 10 ||
            description.length > 5000
        ) {
            return NextResponse.json(
                { error: "জিনিসের নাম, ক্যাটাগরি ও বর্ণনা সঠিকভাবে দিন।" },
                { status: 400 }
            );
        }

        // 7. Validate location
        if (
            !division ||
            !district ||
            !upazila ||
            division.length > 100 ||
            district.length > 100 ||
            upazila.length > 100 ||
            union.length > 100 ||
            village.length > 150 ||
            ward.length > 50 ||
            address.length > 500
        ) {
            return NextResponse.json(
                { error: "লোকেশনের তথ্য সঠিকভাবে পূরণ করুন।" },
                { status: 400 }
            );
        }

        // 8. Validate incident date
        const date = new Date(
            `${incidentDate}T00:00:00.000Z`
        );

        if (
            !incidentDate ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== incidentDate ||
            date > new Date()
        ) {
            return NextResponse.json(
                {
                    error:
                        type === "LOST"
                            ? "সঠিক হারানোর তারিখ নির্বাচন করুন।"
                            : "সঠিক পাওয়ার তারিখ নির্বাচন করুন।",
                },
                { status: 400 }
            );
        }

        // 9. Validate reward information
        const hasRewardValue = clean(
            formData.get("hasReward")
        );

        if (
            hasRewardValue !== "true" &&
            hasRewardValue !== "false"
        ) {
            return NextResponse.json(
                { error: "পুরস্কারের তথ্য সঠিক নয়।" },
                { status: 400 }
            );
        }

        const hasReward = hasRewardValue === "true";

        let rewardType: "CASH" | "GIFT" | "OTHER" | null = null;
        let rewardAmount: number | null = null;
        let rewardDescription: string | null = null;
        let rewardTerms: string | null = null;

        if (hasReward) {
            const submittedRewardType = clean(
                formData.get("rewardType")
            );

            const submittedRewardAmount = clean(
                formData.get("rewardAmount")
            );

            const submittedRewardDescription = clean(
                formData.get("rewardDescription")
            );

            const submittedRewardTerms = clean(
                formData.get("rewardTerms")
            );

            if (
                !["CASH", "GIFT", "OTHER"].includes(
                    submittedRewardType
                )
            ) {
                return NextResponse.json(
                    { error: "পুরস্কারের ধরন নির্বাচন করুন।" },
                    { status: 400 }
                );
            }

            if (
                submittedRewardDescription.length >
                MAX_REWARD_TEXT_LENGTH ||
                submittedRewardTerms.length >
                MAX_REWARD_TEXT_LENGTH
            ) {
                return NextResponse.json(
                    {
                        error:
                            "পুরস্কারের বিবরণ সর্বোচ্চ ১০০০ অক্ষরের হতে পারবে।",
                    },
                    { status: 400 }
                );
            }

            rewardType = submittedRewardType as
                | "CASH"
                | "GIFT"
                | "OTHER";

            if (rewardType === "CASH") {
                if (
                    !/^[1-9]\d{0,4}$/.test(
                        submittedRewardAmount
                    )
                ) {
                    return NextResponse.json(
                        { error: "পুরস্কারের পরিমাণ সঠিকভাবে দিন।" },
                        { status: 400 }
                    );
                }

                const amount = Number(submittedRewardAmount);

                if (
                    !Number.isInteger(amount) ||
                    amount < 1 ||
                    amount > MAX_REWARD_AMOUNT
                ) {
                    return NextResponse.json(
                        {
                            error:
                                "নগদ পুরস্কার ১ থেকে ৫০,০০০ টাকার মধ্যে হতে হবে।",
                        },
                        { status: 400 }
                    );
                }

                rewardAmount = amount;
                rewardDescription =
                    submittedRewardDescription || null;
            } else {
                if (!submittedRewardDescription) {
                    return NextResponse.json(
                        { error: "পুরস্কারের বিস্তারিত বিবরণ লিখুন।" },
                        { status: 400 }
                    );
                }

                rewardAmount = null;
                rewardDescription =
                    submittedRewardDescription;
            }

            rewardTerms = submittedRewardTerms || null;
        }

        // 10. Validate images
        const imageEntries = formData.getAll("images");

        if (
            imageEntries.length === 0 ||
            imageEntries.length > MAX_IMAGES ||
            imageEntries.some(
                (item) =>
                    !(item instanceof File) ||
                    item.size === 0
            )
        ) {
            return NextResponse.json(
                { error: "কমপক্ষে ১টি এবং সর্বোচ্চ ৫টি ছবি দিন।" },
                { status: 400 }
            );
        }

        const files = imageEntries as File[];

        for (const file of files) {
            if (
                file.size > MAX_FILE_SIZE ||
                !ALLOWED_TYPES.includes(file.type)
            ) {
                return NextResponse.json(
                    { error: "ছবির ফরম্যাট বা সাইজ সঠিক নয়।" },
                    { status: 400 }
                );
            }
        }

        // 11. Upload images
        const imageUrls: string[] = [];

        for (const file of files) {
            const url = await uploadImage(file);
            imageUrls.push(url);

            const publicId = getPublicId(url);

            if (publicId) {
                uploadedPublicIds.push(publicId);
            }
        }

        // 12. Save report and profile together
        const report = await prisma.$transaction(
            async (tx) => {
                const newReport = await tx.report.create({
                    data: {
                        type,
                        title,
                        category,
                        description,
                        images: imageUrls,
                        incidentDate: date,

                        contactNumber,

                        division,
                        district,
                        upazila,
                        union: union || null,
                        village: village || null,
                        ward: ward || null,
                        address: address || null,

                        hasReward,
                        rewardType,
                        rewardAmount,
                        rewardDescription,
                        rewardTerms,

                        userId: session.user.id,
                    },
                });

                await tx.profile.upsert({
                    where: {
                        userId: session.user.id,
                    },
                    create: {
                        userId: session.user.id,
                        whatsappNumber:
                            whatsappNumber || null,
                        whatsappEnabled,
                    },
                    update: {
                        whatsappNumber:
                            whatsappNumber || null,
                        whatsappEnabled,
                    },
                });

                return newReport;
            }
        );

        return NextResponse.json(
            {
                success: true,
                message: "রিপোর্ট সফলভাবে জমা হয়েছে।",
                report: {
                    id: report.id,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("CREATE_REPORT_ERROR:", error);

        await Promise.allSettled(
            uploadedPublicIds.map((publicId) =>
                cloudinary.uploader.destroy(publicId, {
                    invalidate: true,
                })
            )
        );

        return NextResponse.json(
            {
                error:
                    error instanceof Error &&
                        error.message.includes("সঠিক")
                        ? error.message
                        : "রিপোর্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}