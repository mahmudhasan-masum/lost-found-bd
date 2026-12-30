
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = [
    "PENDING",
    "UNDER_REVIEW",
    "VERIFIED",
    "FOUND",
    "CLOSED",
    "REJECTED",
] as const;

type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

function errorResponse(
    error: string,
    status: number
) {
    return NextResponse.json(
        {
            success: false,
            error,
        },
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
            return errorResponse(
                "প্রথমে Login করুন।",
                401
            );
        }

        // 2. Admin authorization
        if (session.user.role !== "admin") {
            return errorResponse(
                "আপনার এই কাজের অনুমতি নেই।",
                403
            );
        }

        // 3. Validate ID
        const { id } = await context.params;

        if (
            !id ||
            typeof id !== "string" ||
            id.length > 100
        ) {
            return errorResponse(
                "Invalid report ID.",
                400
            );
        }

        // 4. Read request body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return errorResponse(
                "Invalid JSON request body.",
                400
            );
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

        const data = body as Record<string, unknown>;

        const hasStatus =
            Object.prototype.hasOwnProperty.call(
                data,
                "status"
            );

        const hasPrivacyReviewed =
            Object.prototype.hasOwnProperty.call(
                data,
                "privacyReviewed"
            );

        const hasAdminNote =
            Object.prototype.hasOwnProperty.call(
                data,
                "adminNote"
            );

        if (
            !hasStatus &&
            !hasPrivacyReviewed &&
            !hasAdminNote
        ) {
            return errorResponse(
                "Update করার মতো কোনো তথ্য পাওয়া যায়নি।",
                400
            );
        }

        // 5. Validate status
        let nextStatus: AllowedStatus | undefined;

        if (hasStatus) {
            if (
                typeof data.status !== "string" ||
                !ALLOWED_STATUSES.includes(
                    data.status as AllowedStatus
                )
            ) {
                return errorResponse(
                    "Invalid report status.",
                    400
                );
            }

            nextStatus = data.status as AllowedStatus;
        }

        // 6. Validate privacy review
        let privacyReviewed: boolean | undefined;

        if (hasPrivacyReviewed) {
            if (
                typeof data.privacyReviewed !== "boolean"
            ) {
                return errorResponse(
                    "Invalid privacy review value.",
                    400
                );
            }

            privacyReviewed = data.privacyReviewed;
        }

        // 7. Validate admin note
        let adminNote: string | null | undefined;

        if (hasAdminNote) {
            if (
                data.adminNote !== null &&
                typeof data.adminNote !== "string"
            ) {
                return errorResponse(
                    "Invalid admin note.",
                    400
                );
            }

            if (
                typeof data.adminNote === "string" &&
                data.adminNote.length > 5000
            ) {
                return errorResponse(
                    "Admin note সর্বোচ্চ 5000 characters হতে পারবে।",
                    400
                );
            }

            adminNote =
                typeof data.adminNote === "string"
                    ? data.adminNote.trim() || null
                    : null;
        }

        // 8. Find existing report
        const existingCase =
            await prisma.missingPersonCase.findUnique({
                where: {
                    id,
                },
                select: {
                    id: true,
                    status: true,
                    privacyReviewed: true,
                    consentToPublish: true,
                },
            });

        if (!existingCase) {
            return errorResponse(
                "Report পাওয়া যায়নি।",
                404
            );
        }

        // 9. Calculate final values
        const finalStatus =
            nextStatus ?? existingCase.status;

        const finalPrivacyReviewed =
            privacyReviewed ?? existingCase.privacyReviewed;

        const isPublicStatus =
            finalStatus === "VERIFIED" ||
            finalStatus === "FOUND";

        // 10. Security & Privacy checks
        if (isPublicStatus) {
            if (!finalPrivacyReviewed) {
                return errorResponse(
                    "Public করার আগে Privacy Review সম্পন্ন করুন।",
                    400
                );
            }

            if (!existingCase.consentToPublish) {
                return errorResponse(
                    "Reporter-এর Public Publication Consent নেই। এই Report Public করা যাবে না।",
                    403
                );
            }
        }

        // 11. Prepare update data
        const updateData: {
            status?: AllowedStatus;
            privacyReviewed?: boolean;
            adminNote?: string | null;
            verifiedAt?: Date | null;
            verifiedById?: string | null;
        } = {};

        if (nextStatus !== undefined) {
            updateData.status = nextStatus;

            if (isPublicStatus) {
                updateData.verifiedAt = new Date();
                updateData.verifiedById = session.user.id;
            } else {
                updateData.verifiedAt = null;
                updateData.verifiedById = null;
            }
        }

        if (privacyReviewed !== undefined) {
            updateData.privacyReviewed = privacyReviewed;
        }

        if (adminNote !== undefined) {
            updateData.adminNote = adminNote;
        }

        // 12. Transaction
        const updatedCase = await prisma.$transaction(
            async (tx) => {
                const updated =
                    await tx.missingPersonCase.update({
                        where: {
                            id,
                        },
                        data: updateData,
                        select: {
                            id: true,
                            caseType: true,
                            status: true,
                            privacyReviewed: true,
                            adminNote: true,
                            verifiedAt: true,
                            verifiedById: true,
                            updatedAt: true,
                        },
                    });

                // Status change history
                if (
                    nextStatus !== undefined &&
                    nextStatus !== existingCase.status
                ) {
                    await tx.missingPersonVerification.create({
                        data: {
                            caseId: id,
                            reviewerId: session.user.id,
                            action: `STATUS_${nextStatus}`,
                            note: null,
                        },
                    });
                }

                // Audit log without storing admin note
                const changes = {
                    previous: {
                        status: existingCase.status,
                        privacyReviewed:
                            existingCase.privacyReviewed,
                    },
                    updated: {
                        status: updated.status,
                        privacyReviewed:
                            updated.privacyReviewed,
                    },
                    adminNoteChanged: hasAdminNote,
                };

                await tx.missingPersonAuditLog.create({
                    data: {
                        caseId: id,
                        actorId: session.user.id,
                        action: "ADMIN_REVIEW_UPDATED",
                        details: JSON.stringify(changes),
                    },
                });

                return updated;
            }
        );

        return NextResponse.json(
            {
                success: true,
                message: "Report successfully updated.",
                report: updatedCase,
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch {
        return errorResponse(
            "Report update করতে সমস্যা হয়েছে।",
            500
        );
    }
}
