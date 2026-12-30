import { NextRequest, NextResponse } from "next/server";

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
        const { id } = await context.params;

        if (!id || id.length > 100) {
            return NextResponse.json(
                { error: "রিপোর্ট ID সঠিক নয়।" },
                { status: 400 }
            );
        }

        const missingPerson =
            await prisma.missingPersonCase.findFirst({
                where: {
                    id,
                    status: {
                        in: ["VERIFIED", "FOUND"],
                    },
                    consentToPublish: true,
                    consentToImage: true,
                    privacyReviewed: true,
                },

                select: {
                    id: true,
                    caseType: true,
                    status: true,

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

                    division: true,
                    district: true,

                    createdAt: true,
                    updatedAt: true,

                    images: {
                        where: {
                            visibility: "PUBLIC",
                        },
                        select: {
                            id: true,
                        },
                        orderBy: {
                            createdAt: "asc",
                        },
                    },
                },
            });

        if (!missingPerson) {
            return NextResponse.json(
                {
                    error:
                        "রিপোর্টটি পাওয়া যায়নি অথবা প্রকাশের অনুমতি নেই।",
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,

                report: {
                    id: missingPerson.id,

                    caseType: missingPerson.caseType,
                    status: missingPerson.status,

                    person: {
                        name:
                            missingPerson.publicName ||
                            missingPerson.nickname ||
                            "নাম প্রকাশ করা হয়নি",

                        age: missingPerson.age,
                        ageIsApproximate:
                            missingPerson.ageIsApproximate,

                        gender: missingPerson.gender,

                        height: missingPerson.height,
                        physicalDescription:
                            missingPerson.physicalDescription,

                        distinguishingMarks:
                            missingPerson.distinguishingMarks,

                        clothingDescription:
                            missingPerson.clothingDescription,
                    },

                    images: missingPerson.images.map((image) => ({
                        id: image.id,
                        imageUrl:
                            `/api/missing-persons/${encodeURIComponent(missingPerson.id)}/images/${encodeURIComponent(image.id)}`,
                    })),

                    incidentDate: missingPerson.incidentDate,

                    location: {
                        division: missingPerson.division,
                        district: missingPerson.district,
                    },

                    createdAt: missingPerson.createdAt,
                    updatedAt: missingPerson.updatedAt,
                },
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
            "MISSING_PERSON_DETAILS_ERROR:",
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