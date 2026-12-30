import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(
    request: NextRequest,
    context: RouteContext
) {
    try {
        // =====================================
        // ADMIN AUTHENTICATION
        // =====================================

        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "প্রথমে Login করুন।" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { error: "এই তথ্য দেখার অনুমতি আপনার নেই।" },
                { status: 403 }
            );
        }

        // =====================================
        // VALIDATE REPORT ID
        // =====================================

        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                { error: "রিপোর্ট ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // =====================================
        // FIND REPORT
        // =====================================

        const report = await prisma.missingPersonCase.findUnique({
            where: {
                id,
            },

            select: {
                id: true,
                caseType: true,
                status: true,

                personName: true,
                publicName: true,
                nickname: true,

                age: true,
                ageIsApproximate: true,
                gender: true,
                height: true,

                physicalDescription: true,
                distinguishingMarks: true,
                clothingDescription: true,

                incidentDate: true,
                incidentTime: true,

                division: true,
                district: true,
                upazila: true,
                union: true,
                village: true,
                lastSeenArea: true,

                circumstances: true,
                additionalInformation: true,

                reporterName: true,
                reporterRelationship: true,
                reporterPhone: true,
                reporterEmail: true,

                consentToPublish: true,
                consentToImage: true,
                privacyReviewed: true,

                policeReportNumber: true,

                adminNote: true,
                verifiedAt: true,
                verifiedById: true,

                userId: true,

                createdAt: true,
                updatedAt: true,

                images: {
                    select: {
                        id: true,
                        imageUrl: true,
                        publicId: true,
                        visibility: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: "asc",
                    },
                },
            },
        });

        if (!report) {
            return NextResponse.json(
                { error: "রিপোর্টটি পাওয়া যায়নি।" },
                { status: 404 }
            );
        }

        // =====================================
        // ADMIN RESPONSE
        // =====================================

        return NextResponse.json(
            {
                success: true,
                report,
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store, max-age=0",
                },
            }
        );
    } catch (error) {
        console.error(
            "ADMIN_MISSING_PERSON_DETAILS_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error: "রিপোর্টের বিস্তারিত তথ্য লোড করা যায়নি।",
            },
            { status: 500 }
        );
    }
}