
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 5;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

type CaseType = "MISSING_PERSON" | "FOUND_PERSON";

type UploadedImage = {
    url: string;
    publicId: string;
};

function clean(value: FormDataEntryValue | null): string {
    return typeof value === "string" ? value.trim() : "";
}

function normalizePhoneNumber(value: string) {
    return value.replace(/[\s()-]/g, "");
}

function isValidPhoneNumber(value: string) {
    return /^\+?\d{10,15}$/.test(value);
}

function parseBoolean(value: string): boolean | null {
    if (value === "true") return true;
    if (value === "false") return false;

    return null;
}

function verifyImageSignature(
    buffer: Buffer,
    type: string
): boolean {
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

async function uploadImage(
    file: File
): Promise<UploadedImage> {
    const buffer = Buffer.from(
        await file.arrayBuffer()
    );

    if (
        buffer.length === 0 ||
        buffer.length > MAX_FILE_SIZE
    ) {
        throw new Error(
            "প্রতিটি ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।"
        );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error(
            "শুধু JPG, PNG এবং WebP ছবি দেওয়া যাবে।"
        );
    }

    if (!verifyImageSignature(buffer, file.type)) {
        throw new Error("ছবির ফাইল সঠিক নয়।");
    }

    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                folder: "lost-found-bd/missing-persons",

                resource_type: "image",

                // Authenticated delivery
                type: "authenticated",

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
                if (
                    error ||
                    !result?.secure_url ||
                    !result?.public_id
                ) {
                    reject(
                        new Error(
                            "ছবি আপলোড করা যায়নি।"
                        )
                    );

                    return;
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                });
            }
        ).end(buffer);
    });
}

async function cleanupImages(
    publicIds: string[]
) {
    await Promise.allSettled(
        publicIds.map((publicId) =>
            cloudinary.uploader.destroy(
                publicId,
                {
                    resource_type: "image",
                    type: "authenticated",
                    invalidate: true,
                }
            )
        )
    );
}

function jsonError(
    message: string,
    status: number
) {
    return NextResponse.json(
        { error: message },
        { status }
    );
}

export async function POST(
    request: NextRequest
) {
    const uploadedImages: UploadedImage[] = [];

    let databaseSaved = false;

    try {
        // =====================================
        // 1. AUTHENTICATION
        // =====================================

        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return jsonError(
                "রিপোর্ট জমা দিতে আগে লগইন করুন।",
                401
            );
        }

        // =====================================
        // 2. FORM DATA
        // =====================================

        const formData = await request.formData();

        const caseTypeValue = clean(
            formData.get("caseType")
        );

        if (
            caseTypeValue !== "MISSING_PERSON" &&
            caseTypeValue !== "FOUND_PERSON"
        ) {
            return jsonError(
                "রিপোর্টের ধরন সঠিক নয়।",
                400
            );
        }

        const caseType: CaseType =
            caseTypeValue;

        // =====================================
        // 3. PERSON INFORMATION
        // =====================================

        const personName = clean(
            formData.get("personName")
        );

        const publicName = clean(
            formData.get("publicName")
        );

        const nickname = clean(
            formData.get("nickname")
        );

        const ageValue = clean(
            formData.get("age")
        );

        const ageIsApproximate = parseBoolean(
            clean(formData.get("ageIsApproximate"))
        );

        const gender = clean(
            formData.get("gender")
        );

        const height = clean(
            formData.get("height")
        );

        const physicalDescription = clean(
            formData.get("physicalDescription")
        );

        const distinguishingMarks = clean(
            formData.get("distinguishingMarks")
        );

        const clothingDescription = clean(
            formData.get("clothingDescription")
        );

        if (
            personName.length > 120 ||
            publicName.length > 120 ||
            nickname.length > 100 ||
            gender.length > 30 ||
            height.length > 50 ||
            physicalDescription.length > 3000 ||
            distinguishingMarks.length > 2000 ||
            clothingDescription.length > 1000
        ) {
            return jsonError(
                "ব্যক্তির তথ্যের কোনো একটি নির্ধারিত সীমার বেশি হয়েছে।",
                400
            );
        }

        let age: number | null = null;

        if (ageValue) {
            if (!/^\d{1,3}$/.test(ageValue)) {
                return jsonError(
                    "বয়স সঠিকভাবে দিন।",
                    400
                );
            }

            age = Number(ageValue);

            if (
                !Number.isInteger(age) ||
                age < 0 ||
                age > 130
            ) {
                return jsonError(
                    "বয়স ০ থেকে ১৩০ বছরের মধ্যে হতে হবে।",
                    400
                );
            }
        }

        if (ageIsApproximate === null) {
            return jsonError(
                "বয়সের আনুমানিক তথ্য সঠিক নয়।",
                400
            );
        }

        if (
            caseType === "MISSING_PERSON" &&
            !personName &&
            !publicName &&
            !nickname
        ) {
            return jsonError(
                "ব্যক্তির অন্তত একটি নাম দিন।",
                400
            );
        }

        // =====================================
        // 4. INCIDENT INFORMATION
        // =====================================

        const incidentDateValue = clean(
            formData.get("incidentDate")
        );

        const incidentTime = clean(
            formData.get("incidentTime")
        );

        const division = clean(
            formData.get("division")
        );

        const district = clean(
            formData.get("district")
        );

        const upazila = clean(
            formData.get("upazila")
        );

        const union = clean(
            formData.get("union")
        );

        const village = clean(
            formData.get("village")
        );

        const lastSeenArea = clean(
            formData.get("lastSeenArea")
        );

        const circumstances = clean(
            formData.get("circumstances")
        );

        const additionalInformation = clean(
            formData.get("additionalInformation")
        );

        if (
            !division ||
            !district ||
            !upazila ||
            !lastSeenArea
        ) {
            return jsonError(
                "লোকেশনের প্রয়োজনীয় তথ্য পূরণ করুন।",
                400
            );
        }

        if (
            division.length > 100 ||
            district.length > 100 ||
            upazila.length > 100 ||
            union.length > 100 ||
            village.length > 150 ||
            lastSeenArea.length > 500
        ) {
            return jsonError(
                "লোকেশনের তথ্য নির্ধারিত সীমার বেশি হয়েছে।",
                400
            );
        }

        if (
            circumstances.length < 10 ||
            circumstances.length > 5000 ||
            additionalInformation.length > 3000
        ) {
            return jsonError(
                "ঘটনার বিবরণ সঠিকভাবে লিখুন।",
                400
            );
        }

        const incidentDate = new Date(
            `${incidentDateValue}T00:00:00.000Z`
        );

        if (
            !incidentDateValue ||
            Number.isNaN(incidentDate.getTime()) ||
            incidentDate.toISOString().slice(0, 10) !==
            incidentDateValue ||
            incidentDate > new Date()
        ) {
            return jsonError(
                "সঠিক ঘটনার তারিখ নির্বাচন করুন।",
                400
            );
        }

        if (
            incidentTime &&
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(
                incidentTime
            )
        ) {
            return jsonError(
                "ঘটনার সময় সঠিকভাবে দিন।",
                400
            );
        }

        // =====================================
        // 5. REPORTER INFORMATION
        // =====================================

        const reporterName = clean(
            formData.get("reporterName")
        );

        const reporterRelationship = clean(
            formData.get("reporterRelationship")
        );

        const reporterPhone = normalizePhoneNumber(
            clean(formData.get("reporterPhone"))
        );

        const reporterEmail = clean(
            formData.get("reporterEmail")
        );

        if (
            reporterName.length < 2 ||
            reporterName.length > 120 ||
            reporterRelationship.length < 2 ||
            reporterRelationship.length > 100 ||
            !isValidPhoneNumber(reporterPhone)
        ) {
            return jsonError(
                "রিপোর্টকারীর নাম, সম্পর্ক ও ফোন নম্বর সঠিকভাবে দিন।",
                400
            );
        }

        if (
            reporterEmail &&
            (
                reporterEmail.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    reporterEmail
                )
            )
        ) {
            return jsonError(
                "সঠিক Email Address দিন।",
                400
            );
        }

        // =====================================
        // 6. CONSENT AND PRIVACY
        // =====================================

        const consentToPublish = parseBoolean(
            clean(formData.get("consentToPublish"))
        );

        const consentToImage = parseBoolean(
            clean(formData.get("consentToImage"))
        );

        if (
            consentToPublish === null ||
            consentToImage === null
        ) {
            return jsonError(
                "Privacy ও Consent-এর তথ্য সঠিক নয়।",
                400
            );
        }

        // =====================================
        // 7. POLICE / GD INFORMATION
        // =====================================

        const policeReportNumber = clean(
            formData.get("policeReportNumber")
        );

        if (policeReportNumber.length > 100) {
            return jsonError(
                "Police Report Number অনেক বড় হয়েছে।",
                400
            );
        }

        // =====================================
        // 8. IMAGE VALIDATION
        // =====================================

        const imageEntries = formData.getAll("images");

        if (imageEntries.length > MAX_IMAGES) {
            return jsonError(
                "সর্বোচ্চ ৫টি ছবি দেওয়া যাবে।",
                400
            );
        }

        const files: File[] = [];

        for (const item of imageEntries) {
            if (!(item instanceof File)) {
                return jsonError(
                    "ছবির তথ্য সঠিক নয়।",
                    400
                );
            }

            if (item.size === 0) {
                return jsonError(
                    "খালি ছবি দেওয়া যাবে না।",
                    400
                );
            }

            if (
                item.size > MAX_FILE_SIZE ||
                !ALLOWED_TYPES.includes(item.type)
            ) {
                return jsonError(
                    "প্রতিটি ছবি সর্বোচ্চ ৫ MB এবং JPG, PNG অথবা WebP হতে হবে।",
                    400
                );
            }

            files.push(item);
        }

        if (files.length > 0 && !consentToImage) {
            return jsonError(
                "ছবি জমা দেওয়ার জন্য Image Consent প্রয়োজন।",
                400
            );
        }

        // =====================================
        // 9. UPLOAD IMAGES
        // =====================================

        for (const file of files) {
            const uploaded = await uploadImage(file);

            uploadedImages.push(uploaded);
        }

        // =====================================
        // 10. DATABASE TRANSACTION
        // =====================================

        const newCase = await prisma.$transaction(
            async (tx) => {
                const createdCase =
                    await tx.missingPersonCase.create({
                        data: {
                            caseType,

                            // Always pending
                            status: "PENDING",

                            personName: personName || null,
                            publicName: publicName || null,
                            nickname: nickname || null,

                            age,
                            ageIsApproximate,

                            gender: gender || null,
                            height: height || null,

                            physicalDescription:
                                physicalDescription || null,

                            distinguishingMarks:
                                distinguishingMarks || null,

                            clothingDescription:
                                clothingDescription || null,

                            incidentDate,
                            incidentTime: incidentTime || null,

                            division,
                            district,
                            upazila,

                            union: union || null,
                            village: village || null,

                            lastSeenArea,

                            circumstances,

                            additionalInformation:
                                additionalInformation || null,

                            // Private reporter information
                            reporterName,
                            reporterRelationship,
                            reporterPhone,
                            reporterEmail: reporterEmail || null,

                            consentToPublish,
                            consentToImage,

                            // Admin must review
                            privacyReviewed: false,

                            policeReportNumber:
                                policeReportNumber || null,

                            // Owner
                            userId: session.user.id,

                            // Uploaded images stay private
                            images: {
                                create: uploadedImages.map(
                                    (image) => ({
                                        imageUrl: image.url,
                                        publicId: image.publicId,

                                        visibility: "ADMIN_ONLY",
                                    })
                                ),
                            },

                            // Audit log
                            auditLogs: {
                                create: {
                                    actorId: session.user.id,
                                    action: "CASE_SUBMITTED",
                                    details:
                                        "Missing person case submitted for admin review.",
                                },
                            },
                        },

                        select: {
                            id: true,
                            caseType: true,
                            status: true,
                            createdAt: true,
                        },
                    });

                return createdCase;
            }
        );

        databaseSaved = true;

        // =====================================
        // 11. SAFE RESPONSE
        // =====================================

        return NextResponse.json(
            {
                success: true,

                message:
                    "রিপোর্ট সফলভাবে জমা হয়েছে। Admin Review-এর পর পরবর্তী ব্যবস্থা নেওয়া হবে।",

                report: {
                    id: newCase.id,
                    caseType: newCase.caseType,
                    status: newCase.status,
                    createdAt: newCase.createdAt,
                },
            },
            {
                status: 201,
            }
        );
    } catch (error) {
        console.error(
            "MISSING_PERSON_CREATE_ERROR:",
            error
        );

        // Remove uploaded images if database save failed
        if (!databaseSaved && uploadedImages.length > 0) {
            await cleanupImages(
                uploadedImages.map(
                    (image) => image.publicId
                )
            );
        }

        const message =
            error instanceof Error
                ? error.message
                : "";

        if (
            message.includes("সঠিক") ||
            message.includes("ছবি") ||
            message.includes("সাইজ")
        ) {
            return jsonError(message, 400);
        }

        return jsonError(
            "রিপোর্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।",
            500
        );
    }
}
