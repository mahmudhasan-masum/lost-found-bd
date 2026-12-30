import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 5;
const MAX_REWARD_AMOUNT = 50000;
const MAX_REWARD_TEXT_LENGTH = 1000;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

// ========================================
// COMMON HELPERS
// ========================================

function clean(value: FormDataEntryValue | null) {
    return typeof value === "string" ? value.trim() : "";
}

function normalizePhoneNumber(value: string) {
    return value.replace(/[\s()-]/g, "");
}

function isValidPhoneNumber(value: string) {
    return /^\+?\d{10,15}$/.test(value);
}

// ========================================
// CLOUDINARY PUBLIC ID
// ========================================

function getPublicId(url: string): string | null {
    try {
        const uploadedUrl = new URL(url);

        if (uploadedUrl.hostname !== "res.cloudinary.com") {
            return null;
        }

        const uploadPath = uploadedUrl.pathname;
        const uploadIndex = uploadPath.indexOf("/image/upload/");

        if (uploadIndex === -1) {
            return null;
        }

        const afterUpload = uploadPath
            .slice(uploadIndex + "/image/upload/".length)
            .replace(/^v\d+\//, "");

        const publicId = afterUpload.replace(/\.[^/.]+$/, "");

        if (!publicId.startsWith("lost-found-bd/reports/")) {
            return null;
        }

        return publicId;
    } catch {
        return null;
    }
}

// ========================================
// IMAGE SIGNATURE VALIDATION
// ========================================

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

// ========================================
// CLOUDINARY IMAGE UPLOAD
// ========================================

async function uploadImage(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());

    if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE) {
        throw new Error("প্রতিটি ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।");
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error("শুধু JPG, PNG এবং WebP ছবি দেওয়া যাবে।");
    }

    if (!verifyImageSignature(buffer, file.type)) {
        throw new Error("ছবির ফাইল সঠিক নয়।");
    }

    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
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
        ).end(buffer);
    });
}

// ========================================
// CLOUDINARY CLEANUP
// ========================================

async function deleteCloudinaryImages(urls: string[]) {
    const publicIds = urls
        .map(getPublicId)
        .filter((id): id is string => Boolean(id));

    const results = await Promise.allSettled(
        publicIds.map((publicId) =>
            cloudinary.uploader.destroy(publicId, {
                resource_type: "image",
                invalidate: true,
            })
        )
    );

    const failed = results.filter(
        (result) => result.status === "rejected"
    );

    if (failed.length > 0) {
        console.error("CLOUDINARY_CLEANUP_ERROR:", failed);
    }
}

// ========================================
// DELETE REPORT
// ========================================

export async function DELETE(
    request: NextRequest,
    context: RouteContext
) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট Delete করতে আগে লগইন করুন।",
                },
                { status: 401 }
            );
        }

        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট ID সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        const report = await prisma.report.findFirst({
            where: {
                id,
                userId: session.user.id,
            },
            select: {
                id: true,
                images: true,
            },
        });

        if (!report) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট পাওয়া যায়নি অথবা এটি আপনার রিপোর্ট নয়।",
                },
                { status: 404 }
            );
        }

        const deleted = await prisma.report.deleteMany({
            where: {
                id: report.id,
                userId: session.user.id,
            },
        });

        if (deleted.count === 0) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট Delete করা যায়নি।",
                },
                { status: 404 }
            );
        }

        await deleteCloudinaryImages(report.images);

        return NextResponse.json({
            success: true,
            message: "রিপোর্ট সফলভাবে Delete হয়েছে।",
        });
    } catch (error) {
        console.error("DELETE_REPORT_ERROR:", error);

        return NextResponse.json(
            {
                error: "রিপোর্ট Delete করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}

// ========================================
// UPDATE REPORT
// ========================================

export async function PUT(
    request: NextRequest,
    context: RouteContext
) {
    const uploadedImageUrls: string[] = [];

    try {
        // 1. Authentication
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট Edit করতে আগে লগইন করুন।",
                },
                { status: 401 }
            );
        }

        // 2. Report ID
        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট ID সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        // 3. Check Ownership
        const existingReport = await prisma.report.findFirst({
            where: {
                id,
                userId: session.user.id,
            },
            select: {
                id: true,
                images: true,
            },
        });

        if (!existingReport) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট পাওয়া যায়নি অথবা এটি আপনার রিপোর্ট নয়।",
                },
                { status: 404 }
            );
        }

        // 4. Read Form Data
        const formData = await request.formData();

        const title = clean(formData.get("title"));
        const category = clean(formData.get("category"));
        const description = clean(formData.get("description"));

        const incidentDateValue = clean(
            formData.get("incidentDate")
        );

        const division = clean(formData.get("division"));
        const district = clean(formData.get("district"));
        const upazila = clean(formData.get("upazila"));
        const union = clean(formData.get("union"));
        const village = clean(formData.get("village"));
        const ward = clean(formData.get("ward"));
        const address = clean(formData.get("address"));

        // 5. Contact Number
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

        // 6. WhatsApp Information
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

        // 7. Text Validation
        if (
            title.length < 2 ||
            title.length > 120 ||
            !category ||
            category.length > 100 ||
            description.length < 10 ||
            description.length > 5000
        ) {
            return NextResponse.json(
                {
                    error: "জিনিসের নাম, ক্যাটাগরি ও বর্ণনা সঠিকভাবে দিন।",
                },
                { status: 400 }
            );
        }

        // 8. Location Validation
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
                {
                    error: "লোকেশনের তথ্য সঠিকভাবে পূরণ করুন।",
                },
                { status: 400 }
            );
        }

        // 9. Date Validation
        const date = new Date(
            `${incidentDateValue}T00:00:00.000Z`
        );

        if (
            !incidentDateValue ||
            !/^\d{4}-\d{2}-\d{2}$/.test(incidentDateValue) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== incidentDateValue ||
            date > new Date()
        ) {
            return NextResponse.json(
                {
                    error: "সঠিক তারিখ নির্বাচন করুন।",
                },
                { status: 400 }
            );
        }

        // 10. Reward Validation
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
                        error: "পুরস্কারের বিবরণ সর্বোচ্চ ১০০০ অক্ষরের হতে পারবে।",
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
                            error: "নগদ পুরস্কার ১ থেকে ৫০,০০০ টাকার মধ্যে হতে হবে।",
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

                rewardDescription =
                    submittedRewardDescription;
            }

            rewardTerms = submittedRewardTerms || null;
        }

        // 11. Existing Images Validation
        const existingImagesValue = clean(
            formData.get("existingImages")
        );

        let keptImages: string[];

        try {
            const parsed: unknown = JSON.parse(existingImagesValue);

            if (
                !Array.isArray(parsed) ||
                parsed.some((url) => typeof url !== "string")
            ) {
                throw new Error("Invalid images");
            }

            keptImages = parsed as string[];
        } catch {
            return NextResponse.json(
                { error: "ছবির তথ্য সঠিক নয়।" },
                { status: 400 }
            );
        }

        const uniqueImages = [...new Set(keptImages)];

        if (
            uniqueImages.length !== keptImages.length ||
            keptImages.some(
                (url) => !existingReport.images.includes(url)
            )
        ) {
            return NextResponse.json(
                { error: "অনুমোদিত নয় এমন ছবি পাওয়া গেছে।" },
                { status: 400 }
            );
        }

        // 12. New Images Validation
        const imageEntries = formData.getAll("newImages");

        if (
            imageEntries.some(
                (item) =>
                    !(item instanceof File) ||
                    item.size === 0
            )
        ) {
            return NextResponse.json(
                { error: "নতুন ছবির ফাইল সঠিক নয়।" },
                { status: 400 }
            );
        }

        const newFiles = imageEntries as File[];

        if (
            keptImages.length + newFiles.length < 1 ||
            keptImages.length + newFiles.length > MAX_IMAGES
        ) {
            return NextResponse.json(
                {
                    error: "কমপক্ষে ১টি এবং সর্বোচ্চ ৫টি ছবি রাখতে পারবেন।",
                },
                { status: 400 }
            );
        }

        for (const file of newFiles) {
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

        // 13. Upload New Images
        const newImageUrls: string[] = [];

        for (const file of newFiles) {
            const url = await uploadImage(file);

            newImageUrls.push(url);
            uploadedImageUrls.push(url);
        }

        const finalImages = [
            ...keptImages,
            ...newImageUrls,
        ];

        // 14. Update Database
        const updatedReport = await prisma.$transaction(
            async (tx) => {
                const updated = await tx.report.updateMany({
                    where: {
                        id: existingReport.id,
                        userId: session.user.id,
                    },
                    data: {
                        title,
                        category,
                        description,
                        images: finalImages,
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
                    },
                });

                if (updated.count === 0) {
                    throw new Error("REPORT_UPDATE_FAILED");
                }

                await tx.profile.upsert({
                    where: {
                        userId: session.user.id,
                    },
                    create: {
                        userId: session.user.id,
                        whatsappNumber: whatsappNumber || null,
                        whatsappEnabled,
                    },
                    update: {
                        whatsappNumber: whatsappNumber || null,
                        whatsappEnabled,
                    },
                });

                return tx.report.findUnique({
                    where: {
                        id: existingReport.id,
                    },
                    select: {
                        id: true,
                        images: true,
                    },
                });
            }
        );

        if (!updatedReport) {
            throw new Error("REPORT_UPDATE_FAILED");
        }

        // 15. Delete Removed Old Images
        const removedImages = existingReport.images.filter(
            (url) => !finalImages.includes(url)
        );

        await deleteCloudinaryImages(removedImages);

        return NextResponse.json({
            success: true,
            message: "রিপোর্ট সফলভাবে Update হয়েছে।",
            report: {
                id: updatedReport.id,
                images: updatedReport.images,
            },
        });
    } catch (error) {
        console.error("UPDATE_REPORT_ERROR:", error);

        // Cleanup newly uploaded images if update fails.
        if (uploadedImageUrls.length > 0) {
            await deleteCloudinaryImages(uploadedImageUrls);
        }

        return NextResponse.json(
            {
                error:
                    error instanceof Error &&
                        error.message !== "REPORT_UPDATE_FAILED" &&
                        error.message !== "Internal Server Error"
                        ? error.message
                        : "রিপোর্ট Update করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}

// ========================================
// UPDATE REPORT STATUS
// ========================================

export async function PATCH(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // 1. Authentication
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                {
                    error: "Status পরিবর্তন করতে আগে লগইন করুন।",
                },
                { status: 401 }
            );
        }

        // 2. Report ID
        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট ID সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        // 3. Read Request Body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                {
                    error: "Request সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        if (
            typeof body !== "object" ||
            body === null ||
            !("status" in body)
        ) {
            return NextResponse.json(
                {
                    error: "Status নির্বাচন করুন।",
                },
                { status: 400 }
            );
        }

        const newStatus = body.status;

        if (
            newStatus !== "ACTIVE" &&
            newStatus !== "RESOLVED" &&
            newStatus !== "CLOSED"
        ) {
            return NextResponse.json(
                {
                    error: "Status সঠিক নয়।",
                },
                { status: 400 }
            );
        }

        // 4. Check Report Ownership
        const report = await prisma.report.findFirst({
            where: {
                id,
                userId: session.user.id,
            },
            select: {
                id: true,
                status: true,
            },
        });

        if (!report) {
            return NextResponse.json(
                {
                    error: "রিপোর্ট পাওয়া যায়নি অথবা এটি আপনার রিপোর্ট নয়।",
                },
                { status: 404 }
            );
        }

        // 5. Validate Status Transition
        const isValidTransition =
            (
                report.status === "ACTIVE" &&
                (
                    newStatus === "RESOLVED" ||
                    newStatus === "CLOSED"
                )
            ) ||
            (
                (
                    report.status === "RESOLVED" ||
                    report.status === "CLOSED"
                ) &&
                newStatus === "ACTIVE"
            );

        if (!isValidTransition) {
            return NextResponse.json(
                {
                    error: "এই Status পরিবর্তন করা সম্ভব নয়।",
                },
                { status: 400 }
            );
        }

        // 6. Update Status
        const updated = await prisma.report.updateMany({
            where: {
                id: report.id,
                userId: session.user.id,
                status: report.status,
            },
            data: {
                status: newStatus,
            },
        });

        if (updated.count === 0) {
            return NextResponse.json(
                {
                    error: "Status পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।",
                },
                { status: 409 }
            );
        }

        // 7. Success Response
        return NextResponse.json({
            success: true,
            message: "রিপোর্টের Status সফলভাবে পরিবর্তন হয়েছে।",
            status: newStatus,
        });
    } catch (error) {
        console.error("UPDATE_REPORT_STATUS_ERROR:", error);

        return NextResponse.json(
            {
                error: "Status পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।",
            },
            { status: 500 }
        );
    }
}