"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import styles from "./site-header.module.css";

type SiteNavigationProps = {
    showMembers: boolean;
};

export function SiteNavigation({
    showMembers,
}: SiteNavigationProps) {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const toggleRef = useRef<HTMLButtonElement>(null);

    const links = [
        { href: "/", label: "Home" },
        { href: "/activities", label: "Explore Activities" },
        ...(showMembers
            ? [{ href: "/members", label: "Meet Our Members" }]
            : []),
        { href: "/about", label: "About Us" },
    ];

    return (
        <div
            className={styles.navigationContainer}
            onKeyDown={(event) => {
                if (event.key === "Escape" && isOpen) {
                    setIsOpen(false);
                    toggleRef.current?.focus();
                }
            }}
        >
            <button
                ref={toggleRef}
                type="button"
                className={styles.menuToggle}
                aria-label={
                    isOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                }
                aria-expanded={isOpen}
                aria-controls="main-navigation"
                onClick={() => setIsOpen((previous) => !previous)}
            >
                <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    {isOpen ? (
                        <>
                            <path d="M6 6l12 12" />
                            <path d="M18 6L6 18" />
                        </>
                    ) : (
                        <>
                            <path d="M3 6h18" />
                            <path d="M3 12h18" />
                            <path d="M3 18h18" />
                        </>
                    )}
                </svg>
            </button>

            <nav
                id="main-navigation"
                aria-label="Main navigation"
                className={`${styles.nav} ${isOpen ? styles.navOpen : ""
                    }`}
            >
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={
                            pathname === link.href
                                ? "page"
                                : undefined
                        }
                        onClick={() => setIsOpen(false)}
                    >
                        {link.label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
