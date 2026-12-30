import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const locale = await getLocale();

    // Check logged-in user
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    // Not logged in
    if (!session) {
        redirect(
            `/${locale}/login?callbackUrl=/${locale}/admin`
        );
    }

    // Only admin can enter
    if (session.user.role !== "admin") {
        redirect(`/${locale}`);
    }

    return <>{children}</>;
}