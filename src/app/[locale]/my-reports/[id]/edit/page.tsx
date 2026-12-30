import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReportEditForm from "@/components/profile/report-edit-form";

type Props = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

export default async function EditReportPage({ params }: Props) {
    const { locale, id } = await params;

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user) {
        redirect(`/${locale}/login`);
    }

    const report = await prisma.report.findFirst({
        where: {
            id,
            userId: session.user.id,
        },
        include: {
            user: {
                include: {
                    profile: true,
                },
            },
        },
    });

    if (!report) {
        notFound();
    }

    return (
        <ReportEditForm
            locale={locale}
            report={{
                id: report.id,
                type: report.type,
                title: report.title,
                category: report.category,
                description: report.description,
                images: report.images,
                contactNumber: report.contactNumber ?? "",
                division: report.division,
                district: report.district,
                upazila: report.upazila,
                union: report.union ?? "",
                village: report.village ?? "",
                ward: report.ward ?? "",
                address: report.address ?? "",
                incidentDate: report.incidentDate.toISOString().slice(0, 10),
                hasReward: report.hasReward,
                rewardType: report.rewardType ?? "CASH",
                rewardAmount: report.rewardAmount?.toString() ?? "",
                rewardDescription: report.rewardDescription ?? "",
                rewardTerms: report.rewardTerms ?? "",
                whatsappNumber: report.user.profile?.whatsappNumber ?? "",
                whatsappEnabled: report.user.profile?.whatsappEnabled ?? false,
            }}
        />
    );
}