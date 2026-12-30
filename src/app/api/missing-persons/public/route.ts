import { NextRequest, NextResponse } from "next/server";

import {
    Prisma,
    MissingPersonCaseType,
} from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;
const MAX_PAGE = 100000;

const ALLOWED_TYPES = [
    "MISSING_PERSON",
    "FOUND_PERSON",
] as const;

function jsonError(message: string, status: number) {
    return NextResponse.json(
        {
            success: false,
            error: message,
        },
        {
            status,
            headers: {
                "Cache-Control": "private, no-store, max-age=0",
            },
        }
    );
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        // =====================================
        // 1. PAGINATION
        // =====================================

        const pageValue = searchParams.get("page") || "1";

        if (!/^\d+$/.test(pageValue)) {
            return jsonError("পেজ নম্বর সঠিক নয়।", 400);
        }

        const page = Number(pageValue);

        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            page > MAX_PAGE
        ) {
            return jsonError("পেজ নম্বর সঠিক নয়।", 400);
        }

        const skip = (page - 1) * PAGE_SIZE;

        // =====================================
        // 2. SEARCH
        // =====================================

        const q = (searchParams.get("q") || "").trim();

        if (q.length > 100) {
            return jsonError(
                "সর্বোচ্চ ১০০ অক্ষর দিয়ে সার্চ করতে পারবেন।",
                400
            );
        }

        // =====================================
        // 3. CASE TYPE
        // =====================================

        const type = searchParams.get("type") || "";

        if (
            type &&
            !ALLOWED_TYPES.includes(
                type as (typeof ALLOWED_TYPES)[number]
            )
        ) {
            return jsonError(
                "রিপোর্টের ধরন সঠিক নয়।",
                400
            );
        }

        // =====================================
        // 4. WHERE FILTER
        // =====================================

        const where: Prisma.MissingPersonCaseWhereInput = {
            status: {
                in: ["VERIFIED", "FOUND"],
            },

            consentToPublish: true,
            consentToImage: true,
            privacyReviewed: true,

            ...(type
                ? {
                    caseType: type as MissingPersonCaseType,
                }
                : {}),

            ...(q
                ? {
                    OR: [
                        {
                            publicName: {
                                contains: q,
                                mode: "insensitive",
                            },
                        },
                        {
                            nickname: {
                                contains: q,
                                mode: "insensitive",
                            },
                        },
                        {
                            district: {
                                contains: q,
                                mode: "insensitive",
                            },
                        },
                        {
                            division: {
                                contains: q,
                                mode: "insensitive",
                            },
                        },
                    ],
                }
                : {}),
        };

        // =====================================
        // 5. FETCH REPORTS AND TOTAL
        // =====================================

        const [reports, total] = await Promise.all([
            prisma.missingPersonCase.findMany({
                where,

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

                    division: true,
                    district: true,

                    incidentDate: true,
                    createdAt: true,
                    updatedAt: true,
                },

                orderBy: [
                    {
                        updatedAt: "desc",
                    },
                    {
                        createdAt: "desc",
                    },
                ],

                skip,
                take: PAGE_SIZE,
            }),

            prisma.missingPersonCase.count({
                where,
            }),
        ]);

        // =====================================
        // 6. FETCH PUBLIC IMAGES SEPARATELY
        // =====================================

        const reportIds = reports.map(
            (report) => report.id
        );

        const images = reportIds.length
            ? await prisma.missingPersonImage.findMany({
                where: {
                    caseId: {
                        in: reportIds,
                    },

                    visibility: "PUBLIC",

                    missingPersonCase: {
                        status: {
                            in: ["VERIFIED", "FOUND"],
                        },

                        consentToPublish: true,
                        consentToImage: true,
                        privacyReviewed: true,
                    },
                },

                select: {
                    id: true,
                    caseId: true,
                },

                orderBy: {
                    createdAt: "asc",
                },
            })
            : [];

        // =====================================
        // 7. GROUP IMAGES BY REPORT
        // =====================================

        const imagesByReport = new Map<
            string,
            Array<{
                id: string;
                imageUrl: string;
            }>
        >();

        for (const image of images) {
            const reportImages =
                imagesByReport.get(image.caseId) || [];

            if (reportImages.length >= 5) {
                continue;
            }

            reportImages.push({
                id: image.id,

                imageUrl:
                    `/api/missing-persons/${encodeURIComponent(image.caseId)}/images/${encodeURIComponent(image.id)}`,
            });

            imagesByReport.set(
                image.caseId,
                reportImages
            );
        }

        // =====================================
        // 8. FORMAT PUBLIC REPORTS
        // =====================================

        const formattedReports = reports.map((report) => ({
            id: report.id,

            caseType: report.caseType,
            status: report.status,

            person: {
                name:
                    report.publicName ||
                    report.nickname ||
                    "নাম প্রকাশ করা হয়নি",

                age: report.age,
                ageIsApproximate:
                    report.ageIsApproximate,

                gender: report.gender,
                height: report.height,
            },

            location: {
                division: report.division,
                district: report.district,
            },

            incidentDate: report.incidentDate,

            images:
                imagesByReport.get(report.id) || [],

            createdAt: report.createdAt,
            updatedAt: report.updatedAt,
        }));

        // =====================================
        // 9. RESPONSE
        // =====================================

        return NextResponse.json(
            {
                success: true,

                reports: formattedReports,

                pagination: {
                    page,
                    pageSize: PAGE_SIZE,
                    total,
                    totalPages: Math.ceil(
                        total / PAGE_SIZE
                    ),

                    hasNextPage:
                        skip + reports.length < total,

                    hasPreviousPage: page > 1,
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
            "PUBLIC_MISSING_PERSON_LIST_ERROR:",
            error
        );

        return jsonError(
            "রিপোর্টের তালিকা লোড করা যায়নি।",
            500
        );
    }
}