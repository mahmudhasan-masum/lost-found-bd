
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MissingPersonImageVisibility } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        id: string;
        imageId: string;
    }>;
};

const ALLOWED_VISIBILITIES = [
    "ADMIN_ONLY",
    "PUBLIC",
] as const;

function errorResponse(error: string, status: number) {
    return NextResponse.json(
        { success: false, error },
        {
            status,
            headers: {
                "Cache-Control": "private, no-store",
            },
        }
    );
}

export async function PATCH(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // 1. Authentication
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user?.id) {
            return errorResponse("প্রথমে Login করুন।", 401);
        }

        // 2. Admin authorization
        if (session.user.role !== "admin") {
            return errorResponse(
                "আপনার এই কাজের অনুমতি নেই।",
                403
            );
        }

        // 3. Validate IDs
        const { id, imageId } = await context.params;

        if (
            !id ||
            !imageId ||
            id.length > 100 ||
            imageId.length > 100
        ) {
            return errorResponse("Invalid ID.", 400);
        }

        // 4. Read request body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return errorResponse("Invalid JSON.", 400);
        }

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            return errorResponse(
                "Invalid request body.",
                400
            );
        }

        // 5. Validate visibility
        const rawVisibility = (
            body as Record<string, unknown>
        ).visibility;

        if (
            typeof rawVisibility !== "string" ||
            !ALLOWED_VISIBILITIES.includes(
                rawVisibility as (typeof ALLOWED_VISIBILITIES)[number]
            )
        ) {
            return errorResponse(
                "Invalid image visibility.",
                400
            );
        }

        const visibility =
            rawVisibility as MissingPersonImageVisibility;

        // 6. Transaction
        const result = await prisma.$transaction(
            async (tx) => {
                const report =
                    await tx.missingPersonCase.findUnique({
                        where: { id },
                        select: {
                            id: true,
                            status: true,
                            consentToPublish: true,
                            consentToImage: true,
                            privacyReviewed: true,
                        },
                    });

                if (!report) {
                    throw new Error("REPORT_NOT_FOUND");
                }

                const image =
                    await tx.missingPersonImage.findFirst({
                        where: {
                            id: imageId,
                            caseId: id,
                        },
                        select: {
                            id: true,
                            visibility: true,
                        },
                    });

                if (!image) {
                    throw new Error("IMAGE_NOT_FOUND");
                }

                // 7. Public permission checks
                if (visibility === "PUBLIC") {
                    const approvedStatus =
                        report.status === "VERIFIED" ||
                        report.status === "FOUND";

                    if (!approvedStatus) {
                        throw new Error(
                            "REPORT_NOT_APPROVED"
                        );
                    }

                    if (
                        !report.consentToPublish ||
                        !report.consentToImage ||
                        !report.privacyReviewed
                    ) {
                        throw new Error(
                            "CONSENT_REQUIRED"
                        );
                    }
                }

                // 8. Update image
                const updatedImage =
                    await tx.missingPersonImage.update({
                        where: {
                            id: imageId,
                        },
                        data: {
                            visibility,
                        },
                        select: {
                            id: true,
                            visibility: true,
                            createdAt: true,
                        },
                    });

                // 9. Audit log
                await tx.missingPersonAuditLog.create({
                    data: {
                        caseId: id,
                        actorId: session.user.id,
                        action: "IMAGE_VISIBILITY_UPDATED",
                        details: JSON.stringify({
                            imageId,
                            previousVisibility:
                                image.visibility,
                            updatedVisibility: visibility,
                        }),
                    },
                });

                return updatedImage;
            }
        );

        // 10. Success response
        return NextResponse.json(
            {
                success: true,
                message:
                    "ছবির Visibility পরিবর্তন হয়েছে।",
                image: result,
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        if (error instanceof Error) {
            switch (error.message) {
                case "REPORT_NOT_FOUND":
                    return errorResponse(
                        "রিপোর্ট পাওয়া যায়নি।",
                        404
                    );

                case "IMAGE_NOT_FOUND":
                    return errorResponse(
                        "ছবি পাওয়া যায়নি।",
                        404
                    );

                case "REPORT_NOT_APPROVED":
                    return errorResponse(
                        "রিপোর্ট VERIFIED অথবা FOUND হতে হবে।",
                        400
                    );

                case "CONSENT_REQUIRED":
                    return errorResponse(
                        "Public করার জন্য প্রয়োজনীয় Consent ও Privacy Review সম্পন্ন হয়নি।",
                        403
                    );
            }
        }

        console.error(
            "IMAGE_VISIBILITY_UPDATE_ERROR:",
            error
        );

        return errorResponse(
            "ছবির Visibility পরিবর্তন করা যায়নি।",
            500
        );
    }
}
