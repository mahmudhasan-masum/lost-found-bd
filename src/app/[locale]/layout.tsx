import type { Metadata } from "next";
import { Tiro_Bangla, Montserrat } from "next/font/google";

import { NextIntlClientProvider } from "next-intl";
import {
    getMessages,
    setRequestLocale,
} from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

import { routing } from "@/i18n/routing";
import ThemeProvider from "@/components/theme-provider";

import "../globals.css";

// বাংলা ফন্ট
const tiroBangla = Tiro_Bangla({
    variable: "--font-bangla",
    weight: ["400"],
    subsets: ["latin"],
    display: "swap",
});

// ইংরেজি ফন্ট
const montserrat = Montserrat({
    variable: "--font-english",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL("https://lost-found-bd.vercel.app"),

    title: {
        default: "Lost & Found BD",
        template: "%s | Lost & Found BD",
    },

    description:
        "বাংলাদেশের হারানো ও পাওয়া জিনিস খুঁজে পাওয়ার একটি নির্ভরযোগ্য প্ল্যাটফর্ম।",

    applicationName: "Lost & Found BD",
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
    children,
    params,
}: Readonly<{
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}>) {
    const { locale } = await params;

    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    setRequestLocale(locale);

    const messages = await getMessages();

    const selectedFont =
        locale === "bn"
            ? tiroBangla.variable
            : montserrat.variable;

    return (
        <html lang={locale} suppressHydrationWarning>
            <body className={selectedFont}>
                <NextIntlClientProvider messages={messages}>
                    <ThemeProvider>
                        {children}
                    </ThemeProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}