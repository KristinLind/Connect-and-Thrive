import Link from "next/link";
import { Suspense } from "react";
import { AuthNavigation } from "@/components/auth/auth-navigation";
import { SiteNavigation } from "@/components/site-navigation";
import { getRequestSession } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import styles from "./site-header.module.css";

async function ApprovedNavigation() {
    const { data: session } = await getRequestSession();

    let showMembers = false;

    if (session?.user) {
        const access = await prisma.userAccess.findUnique({
            where: {
                authUserId: session.user.id,
            },
            select: {
                status: true,
            },
        });

        showMembers = access?.status === "APPROVED";
    }

    return <SiteNavigation showMembers={showMembers} />;
}

export function SiteHeader() {
    return (
        <header className={styles.header}>
            <div className={styles.topRow}>
                <div className={styles.brand}>
                    <Link href="/" className={styles.logo}>
                        Connect <span>&</span> Thrive
                    </Link>

                    <p className={styles.tagline}>
                        Friendship • Activities • Belonging
                    </p>
                </div>

                <div className={styles.rightSide}>
                    <Suspense fallback={null}>
                        <AuthNavigation />
                    </Suspense>

                    <Suspense fallback={null}>
                        <ApprovedNavigation />
                    </Suspense>
                </div>
            </div>
        </header>
    );
}