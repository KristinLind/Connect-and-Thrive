"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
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
    const navRef = useRef<HTMLElement>(null);

    const links = [
        { href: "/", label: "Home" },
        { href: "/activities", label: "Explore Activities" },
        ...(showMembers
            ? [{ href: "/members", label: "Meet Our Members" }]
            : []),
        { href: "/about", label: "About Us" },
    ];

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (
                toggleRef.current &&
                !toggleRef.current.contains(target) &&
                navRef.current &&
                !navRef.current.contains(target)
            ) {
                setIsOpen(false);
                document.body.classList.remove("menu-open");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div
            className={styles.navigationContainer}
            onKeyDown={(event) => {
                if (event.key === "Escape" && isOpen) {
                    setIsOpen(false);
                    document.body.classList.remove("menu-open");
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
                onClick={() => {
                    const next = !isOpen;
                    setIsOpen(next);
                    document.body.classList.toggle("menu-open", next);
                }}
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
                ref={navRef}
                id="main-navigation"
                aria-label="Main navigation"
                className={`${styles.nav} ${isOpen ? styles.navOpen : ""}`}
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
                        onClick={() => {
                            setIsOpen(false);
                            document.body.classList.remove("menu-open");
                        }}
                    >
                        {link.label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}