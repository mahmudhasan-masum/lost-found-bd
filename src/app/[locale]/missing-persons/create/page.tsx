import { getLocale } from "next-intl/server";
import CreateMissingPersonForm from "@/components/missing-persons/create-missing-person-form";

export default async function CreateMissingPersonPage() {
    const locale = await getLocale();
    const bn = locale === "bn";

    return (
        <CreateMissingPersonForm
            locale={locale}
            bn={bn}
        />
    );
}