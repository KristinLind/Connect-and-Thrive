"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import styles from "./page.module.css";

export default function AccountSettingsPage() {
    const { data: session, isPending } = authClient.useSession();

    const [name, setName] = useState<string | null>(null);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);

    const [pending, setPending] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const registeredName = name ?? session?.user?.name ?? "";

    async function saveName(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!registeredName.trim()) {
            setError("Please enter your registered name.");
            return;
        }

        setPending(true);

        try {
            const result = await authClient.updateUser({
                name: registeredName.trim(),
            });

            if (result.error) {
                setError(
                    result.error.message || "Unable to update name."
                );
                return;
            }

            setName(registeredName.trim());
            setMessage("Your registered name has been updated.");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update your registered name."
            );
        } finally {
            setPending(false);
        }
    }

    async function savePassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setMessage("");

        if (newPassword.length < 8) {
            setError(
                "Your new password must contain at least 8 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Your new passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setError("Please choose a different password.");
            return;
        }

        setPending(true);

        try {
            const result = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: true,
            });

            if (result.error) {
                setError(
                    result.error.message || "Unable to change password."
                );
                return;
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setShowPasswords(false);

            setMessage("Your password has been changed successfully.");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to change your password."
            );
        } finally {
            setPending(false);
        }
    }

    if (isPending) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <p>Loading account settings...</p>
                </div>
            </main>
        );
    }

    if (!session?.user) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <section className={styles.section}>
                        <h1>Sign In Required</h1>
                        <p>Please sign in to manage your account.</p>

                        <Link
                            href="/sign-in"
                            className={styles.backLink}
                        >
                            Go to Sign In
                        </Link>
                    </section>
                </div>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <header className={styles.header}>
                    <p className={styles.eyebrow}>
                        CONNECT &amp; THRIVE
                    </p>

                    <h1>Account Settings</h1>

                    <p className={styles.description}>
                        Manage your private account information
                        and login credentials.
                    </p>

                    <Link
                        href="/profile/create"
                        className={styles.backLink}
                    >
                        ← Return to My Profile
                    </Link>
                </header>

                {message && (
                    <p role="status" className={styles.success}>
                        {message}
                    </p>
                )}

                {error && (
                    <p role="alert" className={styles.error}>
                        {error}
                    </p>
                )}

                <section className={styles.section}>
                    <h2>Account Information</h2>

                    <p className={styles.sectionDescription}>
                        Manage the name associated with your
                        registered account.
                    </p>

                    <form
                        onSubmit={saveName}
                        className={styles.form}
                    >
                        <div className={styles.field}>
                            <label htmlFor="account-name">
                                Registered Name
                            </label>

                            <input
                                id="account-name"
                                type="text"
                                autoComplete="name"
                                value={registeredName}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                maxLength={80}
                                disabled={pending}
                                required
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="account-email">
                                Registered Email Address
                            </label>

                            <input
                                id="account-email"
                                type="email"
                                value={session.user.email}
                                aria-describedby="email-help"
                                readOnly
                            />

                            <small id="email-help">
                                Email address changes are not
                                currently available.
                            </small>
                        </div>

                        <button
                            type="submit"
                            className={styles.button}
                            disabled={pending}
                        >
                            {pending
                                ? "Please wait..."
                                : "Save Registered Name"}
                        </button>
                    </form>
                </section>

                <section className={styles.section}>
                    <h2>Change Password</h2>

                    <p className={styles.sectionDescription}>
                        Keep your account secure by choosing
                        a strong, unique password.
                    </p>

                    <form
                        onSubmit={savePassword}
                        className={styles.form}
                    >
                        <div className={styles.field}>
                            <label htmlFor="current-password">
                                Current Password
                            </label>

                            <input
                                id="current-password"
                                type={
                                    showPasswords ? "text" : "password"
                                }
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(event) =>
                                    setCurrentPassword(event.target.value)
                                }
                                disabled={pending}
                                required
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="new-password">
                                New Password
                            </label>

                            <input
                                id="new-password"
                                type={
                                    showPasswords ? "text" : "password"
                                }
                                autoComplete="new-password"
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                minLength={8}
                                disabled={pending}
                                required
                            />

                            <small>
                                Use at least 8 characters.
                            </small>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="confirm-password">
                                Confirm New Password
                            </label>

                            <input
                                id="confirm-password"
                                type={
                                    showPasswords ? "text" : "password"
                                }
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                minLength={8}
                                disabled={pending}
                                required
                            />
                        </div>

                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={showPasswords}
                                onChange={(event) =>
                                    setShowPasswords(event.target.checked)
                                }
                            />
                            Show passwords
                        </label>

                        <p className={styles.securityNote}>
                            Changing your password will sign
                            you out of other active sessions.
                        </p>

                        <button
                            type="submit"
                            className={styles.button}
                            disabled={pending}
                        >
                            {pending
                                ? "Please wait..."
                                : "Update Password"}
                        </button>
                    </form>
                </section>
            </div>
        </main>
    );
}
