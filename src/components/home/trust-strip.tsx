import {
    ShieldCheck,
    Users,
    Headset,
    Handshake,
} from "lucide-react";

type TrustStripProps = {
    t: {
        safe: string;
        safeSub: string;
        community: string;
        communitySub: string;
        support: string;
        supportSub: string;
        trusted: string;
        trustedSub: string;
    };
};

export default function TrustStrip({ t }: TrustStripProps) {
    const items = [
        {
            icon: ShieldCheck,
            title: t.safe,
            sub: t.safeSub,
        },
        {
            icon: Users,
            title: t.community,
            sub: t.communitySub,
        },
        {
            icon: Headset,
            title: t.support,
            sub: t.supportSub,
        },
        {
            icon: Handshake,
            title: t.trusted,
            sub: t.trustedSub,
        },
    ];

    return (
        <section className="container-main py-4">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-green-100 bg-[#edf9f2] p-4 dark:border-green-900/30 dark:bg-[#18392a]">
                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="flex items-center justify-center gap-3 border-border px-2 md:border-r last:md:border-r-0"
                        >
                            <Icon
                                size={31}
                                className="shrink-0 text-primary"
                            />

                            <div>
                                <h3 className="text-xs font-extrabold">
                                    {item.title}
                                </h3>

                                <p className="mt-1 text-[10px] text-muted-foreground">
                                    {item.sub}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}