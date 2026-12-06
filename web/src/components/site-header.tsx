import Link from "next/link";
import { Suspense } from "react";
import { AuthNavigation } from "@/components/auth/auth-navigation";
import { SiteNavigation } from "@/components/site-navigation";
import { getRequestSession, getRequestMemberAccess } from "@/lib/auth/server";
import styles from "./site-header.module.css";

async function ApprovedNavigation() {
    const { data: session } = await getRequestSession();

    let showMembers = false;

    if (session?.user) {
        const access = await getRequestMemberAccess(session.user.id);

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
                        Connect <span>&amp;</span> Thrive
                    </Link>

                    <p className={styles.tagline}>
                        Friendship • Activities • Belonging
                    </p>
                </div>

                <Suspense fallback={null}>
                    <AuthNavigation />
                </Suspense>
            </div>

            <Suspense fallback={null}>
                <ApprovedNavigation />
            </Suspense>
        </header>
    );
}
