import { NextRequest, NextResponse } from "next/server";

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
        // 1. Authentication
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "প্রথমে Login করুন।" },
                { status: 401 }
            );
        }

        // 2. Get report ID
        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                { error: "রিপোর্ট ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        // 3. Find report belonging to logged-in user
        const report = await prisma.missingPersonCase.findFirst({
            where: {
                id,
                userId: session.user.id,
            },

            select: {
                id: true,
                caseType: true,
                status: true,

                // Person information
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

                // Incident information
                incidentDate: true,
                incidentTime: true,
                lastSeenArea: true,
                circumstances: true,
                additionalInformation: true,

                // Location
                division: true,
                district: true,
                upazila: true,
                union: true,
                village: true,

                // Reporter information
                reporterName: true,
                reporterRelationship: true,
                reporterPhone: true,
                reporterEmail: true,

                // Consent and privacy
                consentToPublish: true,
                consentToImage: true,
                privacyReviewed: true,

                // Admin information
                policeReportNumber: true,
                adminNote: true,
                verifiedAt: true,

                // Images
                images: {
                    select: {
                        id: true,
                        visibility: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: "asc",
                    },
                },

                // Timestamps
                createdAt: true,
                updatedAt: true,
            },
        });

        // 4. Report not found
        if (!report) {
            return NextResponse.json(
                {
                    error:
                        "রিপোর্টটি পাওয়া যায়নি অথবা এটি আপনার রিপোর্ট নয়।",
                },
                { status: 404 }
            );
        }

        // 5. Return report details
        return NextResponse.json(
            {
                success: true,

                report: {
                    id: report.id,
                    caseType: report.caseType,
                    status: report.status,

                    person: {
                        name:
                            report.publicName ||
                            report.personName ||
                            report.nickname ||
                            "নাম দেওয়া হয়নি",

                        publicName: report.publicName,
                        personName: report.personName,
                        nickname: report.nickname,

                        age: report.age,
                        ageIsApproximate: report.ageIsApproximate,
                        gender: report.gender,

                        height: report.height,
                        physicalDescription:
                            report.physicalDescription,

                        distinguishingMarks:
                            report.distinguishingMarks,

                        clothingDescription:
                            report.clothingDescription,
                    },

                    incident: {
                        date: report.incidentDate,
                        time: report.incidentTime,
                        lastSeenArea: report.lastSeenArea,
                        circumstances: report.circumstances,
                        additionalInformation:
                            report.additionalInformation,
                    },

                    location: {
                        division: report.division,
                        district: report.district,
                        upazila: report.upazila,
                        union: report.union,
                        village: report.village,
                    },

                    reporter: {
                        name: report.reporterName,
                        relationship: report.reporterRelationship,
                        phone: report.reporterPhone,
                        email: report.reporterEmail,
                    },

                    images: report.images,

                    consent: {
                        consentToPublish:
                            report.consentToPublish,

                        consentToImage:
                            report.consentToImage,

                        privacyReviewed:
                            report.privacyReviewed,
                    },

                    policeReportNumber:
                        report.policeReportNumber,

                    adminNote: report.adminNote,

                    verifiedAt: report.verifiedAt,

                    createdAt: report.createdAt,
                    updatedAt: report.updatedAt,
                },
            },
            {
                status: 200,
                headers: {
                    "Cache-Control":
                        "private, no-store, max-age=0",
                },
            }
        );
    } catch (error) {
        console.error(
            "OWNER_MISSING_PERSON_DETAILS_ERROR:",
            error
        );

        return NextResponse.json(
            {
                error:
                    "রিপোর্টের বিস্তারিত তথ্য লোড করা যায়নি।",
            },
            { status: 500 }
        );
    }
}