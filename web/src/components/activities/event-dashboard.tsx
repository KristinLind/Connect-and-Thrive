"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { FavoriteButton } from "@/components/activities/favorite-button";
import { LocalizedDateTime } from "@/components/shared/localized-date-time";
import { TimeZoneSelect } from "@/components/shared/time-zone-select";
import { convertEventDateToUtc } from "@/lib/dates/convert-event-date";
import { getLocalTimeZone } from "@/lib/dates/format-date";
import styles from "./event-dashboard.module.css";
import Link from "next/link";

type ActivityRecord = {
    id: string;
    title: string;
    description: string;
    location: string;
    date: string;
    timeZone?: string | null;
    canDelete: boolean;
    isSaved: boolean;
    capacity: number | null;
    isRegistered: boolean;
    registeredCount: number;
    availableSpots: number | null;
    isFull: boolean;
};

function subscribe() {
    return () => {};
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

export function EventDashboard({
    initialEvents,
    registeredOnly = false,
}: {
    initialEvents: ActivityRecord[];
    registeredOnly?: boolean;
}) {
    const router = useRouter();
    useEffect(() => {
        function refreshEvents() {
            if (document.visibilityState === "visible") {
                router.refresh();
            }
        }

        const interval = window.setInterval(refreshEvents, 5000);

        window.addEventListener("focus", refreshEvents);
        document.addEventListener("visibilitychange", refreshEvents);

        return () => {
            window.clearInterval(interval);
            window.removeEventListener("focus", refreshEvents);
            document.removeEventListener(
                "visibilitychange",
                refreshEvents
            );
        };
    }, [router]);

    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);
    const [selectedEventTimeZone, setEventTimeZone] = useState("");

    const isClient = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const eventTimeZone =
        selectedEventTimeZone || (isClient ? getLocalTimeZone() : "");
    const [registrationPending, setRegistrationPending] =
        useState<string | null>(null);

    async function createEvent(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setPending(true);

        const formElement = event.currentTarget;
        const form = new FormData(formElement);
        const capacityValue = String(form.get("capacity") ?? "").trim();

        const selectedTimeZone = String(form.get("timeZone") ?? "");

        const conversion = convertEventDateToUtc(
            String(form.get("date") ?? ""),
            selectedTimeZone
        );

        if (!conversion.success) {
            setError(conversion.error);
            setPending(false);
            return;
        }

        const eventDate = new Date(conversion.date);

        if (eventDate.getTime() <= Date.now()) {
            setError("Please select an event date and time in the future.");
            setPending(false);
            return;
        }


        const payload = {
            title: form.get("title"),
            description: form.get("description"),
            location: form.get("location"),
            date: eventDate.toISOString(),
            timeZone: selectedTimeZone,
            capacity:
                capacityValue === ""
                    ? null
                    : Number(capacityValue),
        };

        try {
            const response = await fetch("/api/activities", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json().catch(() => null);

            if (!response.ok) {
                setError(
                    result?.error ?? "Could not save the activity."
                );
                return;
            }

            formElement.reset();
            router.refresh();
        } catch {
            setError("Could not connect to the server.");
        } finally {
            setPending(false);
        }
    }

    async function toggleRegistration(activity: ActivityRecord) {
        if (registrationPending !== null) return;

        setError("");
        setRegistrationPending(activity.id);

        try {
            const response = await fetch(
                `/api/activities/${encodeURIComponent(activity.id)}/rsvp`,
                {
                    method: activity.isRegistered ? "DELETE" : "POST",
                }
            );

            const result = await response.json().catch(() => null);

            if (!response.ok) {
                setError(
                    result?.error ??
                    "Could not update your registration."
                );

                router.refresh();
                return;
            }

            router.refresh();
        } catch {
            setError("Could not connect to the server.");
        } finally {
            setRegistrationPending(null);
        }
    }

    async function deleteEvent(id: string) {
        if (
            !window.confirm(
                "Are you sure you want to delete this event? All registrations for this event will also be removed."
            )
        ) {
            return;
        }

        setError("");

        try {
            const response = await fetch(
                `/api/activities/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );

            if (!response.ok) {
                const result = await response.json().catch(() => null);

                setError(
                    result?.error ?? "Could not delete the activity."
                );

                return;
            }

            router.refresh();
        } catch {
            setError("Could not connect to the server.");
        }
    }

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <span className={styles.sectionLabel}>
                    {registeredOnly
                        ? "YOUR UPCOMING EXPERIENCES"
                        : "CONNECT WITH YOUR COMMUNITY"}
                </span>

                <h1>
                    {registeredOnly
                        ? "My Registered Activities"
                        : "Community Events"}
                </h1>

                <p>
                    {registeredOnly
                        ? "Keep track of your upcoming activities and manage your event registrations."
                        : "Discover upcoming activities, make new friends, and bring your community together."}
                </p>

                <nav
                    className={styles.headingNavigation}
                    aria-label="Activity page shortcuts"
                >
                    <div className={styles.primaryActions}>
                        {registeredOnly ? (
                            <Link
                                href="/activities/events"
                                className={styles.primaryButton}
                            >
                                Browse Community Events →
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="#create-event"
                                    className={styles.primaryButton}
                                >
                                    + Create an Event
                                </Link>

                                <Link
                                    href="/my-groups#create-group"
                                    className={styles.coralButton}
                                >
                                    + Create a Group
                                </Link>
                            </>
                        )}
                    </div>

                    <div className={styles.secondaryActions}>
                        <Link
                            href="/saved-activities"
                            className={styles.outlineButton}
                        >
                            My Saved Activities
                        </Link>

                        {!registeredOnly && (
                            <Link
                                href="/registered-activities"
                                className={styles.outlineButton}
                            >
                                My Registered Activities
                            </Link>
                        )}

                        <Link
                            href="/my-groups#available-groups"
                            className={styles.outlineButton}
                        >
                            Find a Group
                        </Link>
                    </div>
                </nav>
            </header>
            <section className={styles.eventsSection}>
                <h2>
                    {registeredOnly
                        ? "Your Upcoming Activities"
                        : "Upcoming Events"}
                </h2>

                {initialEvents.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>
                            {registeredOnly
                                ? "You haven't registered for any upcoming activities yet."
                                : "No upcoming events yet."}
                        </p>
                        <p>
                            {registeredOnly
                                ? "Explore community events and find something you would love to join!"
                                : "Be the first to create an activity!"}
                        </p>
                    </div>
                ) : (
                    <div className={styles.eventGrid}>
                        {initialEvents.map((activity) => (
                            <article
                                key={activity.id}
                                className={styles.eventCard}
                            >
                                <h3>{activity.title}</h3>

                                <p>{activity.description}</p>

                                <p className={styles.eventMeta}>
                                    {activity.location}
                                </p>

                                <p className={styles.eventMeta}>
                                    <LocalizedDateTime value={activity.date} eventTimeZone={activity.timeZone} />
                                </p>

                                <div className={styles.capacitySection}>
                                    <div className={styles.capacitySummary}>
                                        <span>
                                            {activity.capacity === null
                                                ? `${activity.registeredCount} registered`
                                                : `${activity.registeredCount} of ${activity.capacity} registered`}
                                        </span>

                                        <span
                                            className={
                                                activity.isFull
                                                    ? styles.fullStatus
                                                    : styles.availableStatus
                                            }
                                        >
                                            {activity.isFull
                                                ? "Event Full"
                                                : activity.availableSpots === null
                                                    ? "Open Registration"
                                                    : `${activity.availableSpots} ${activity.availableSpots === 1 ? "spot" : "spots"} available`}
                                        </span>
                                    </div>

                                    {activity.capacity !== null && (
                                        <div
                                            className={styles.capacityTrack}
                                            role="progressbar"
                                            aria-label="Event capacity"
                                            aria-valuemin={0}
                                            aria-valuemax={activity.capacity}
                                            aria-valuenow={Math.min(
                                                activity.registeredCount,
                                                activity.capacity
                                            )}
                                        >
                                            <div
                                                className={
                                                    activity.isFull
                                                        ? styles.capacityFillFull
                                                        : styles.capacityFill
                                                }
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        (activity.registeredCount /
                                                            activity.capacity) *
                                                        100
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    )}

                                    {activity.isRegistered && (
                                        <p className={styles.registeredStatus}>
                                            ✓ You&apos;re registered!
                                        </p>
                                    )}
                                </div>

                                <div className={styles.eventActions}>
                                    <FavoriteButton
                                        activityId={activity.id}
                                        initialSaved={activity.isSaved}
                                    />

                                    <button
                                        type="button"
                                        className={
                                            activity.isRegistered
                                                ? styles.cancelButton
                                                : styles.joinButton
                                        }
                                        disabled={
                                            registrationPending !== null ||
                                            (
                                                activity.isFull &&
                                                !activity.isRegistered
                                            )
                                        }
                                        onClick={() =>
                                            toggleRegistration(activity)
                                        }
                                    >
                                        {registrationPending === activity.id
                                            ? "Updating..."
                                            : activity.isRegistered
                                                ? "Cancel Registration"
                                                : activity.isFull
                                                    ? "Event Full"
                                                    : "Join Event"}
                                    </button>

                                    {activity.canDelete && (
                                        <button
                                            type="button"
                                            className={styles.deleteButton}
                                            onClick={() =>
                                                deleteEvent(activity.id)
                                            }
                                        >
                                            Delete Event
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {error && initialEvents.length > 0 && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}
            </section>

            {!registeredOnly && (
                <section
                    id="create-event"
                    className={styles.formCard}
                    style={{ scrollMarginTop: 160 }}
                >
                    <h2>Create a Community Event</h2>

                    <p className={styles.intro}>
                        Have an activity in mind? Share the details
                        and invite others to join you.
                    </p>

                    <div
                        style={{
                            background: "#f0f9f9",
                            borderRadius: 12,
                            padding: 18,
                            margin: "20px 0",
                            color: "#20364d",
                        }}
                    >
                        <strong>
                            Planning a recurring activity instead?
                        </strong>

                        <p style={{ margin: "8px 0 12px" }}>
                            Start a group based on shared interests
                            and regular gatherings.
                        </p>

                        <Link
                            href="/my-groups#create-group"
                            style={{
                                color: "#087b83",
                                fontWeight: 700,
                            }}
                        >
                            Create a Group →
                        </Link>
                    </div>

                    <form onSubmit={createEvent} className={styles.form}>
                        <div className={styles.field}>
                            <label htmlFor="event-title">
                                Event Name
                            </label>

                            <input
                                id="event-title"
                                name="title"
                                placeholder="e.g., Saturday Hiking Adventure"
                                required
                                maxLength={120}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="event-description">
                                Description
                            </label>

                            <textarea
                                id="event-description"
                                name="description"
                                placeholder="Describe the activity and what participants should bring."
                                required
                                maxLength={5000}
                                rows={4}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="event-location">
                                Location
                            </label>

                            <input
                                id="event-location"
                                name="location"
                                placeholder="e.g., South Jordan, Utah"
                                required
                                maxLength={300}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="event-time-zone">
                                Event Time Zone
                            </label>

                            <TimeZoneSelect
                                value={eventTimeZone}
                                onChange={setEventTimeZone}
                            />

                            <p className={styles.helper}>
                                Select the time zone where the event will take place.
                            </p>

                            <button
                                type="button"
                                className={styles.localTimeZoneButton}
                                onClick={() => setEventTimeZone(getLocalTimeZone())}
                            >
                                Use my local time zone
                            </button>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="event-date">
                                Date and Time
                            </label>

                            <input
                                id="event-date"
                                name="date"
                                type="datetime-local"
                                required
                            />

                            <p className={styles.helper}>
                                Enter the date and time in the event&apos;s selected time zone.
                            </p>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="event-capacity">
                                Maximum Number of Participants
                            </label>

                            <input
                                id="event-capacity"
                                name="capacity"
                                type="number"
                                min={1}
                                max={500}
                                step={1}
                                placeholder="e.g., 12"
                            />

                            <p className={styles.helper}>
                                Optional. Leave blank for unlimited
                                participants. Registration closes when
                                the event reaches its maximum capacity.
                            </p>
                        </div>

                        {error && (
                            <p className={styles.error} role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className={styles.createButton}
                            disabled={pending}
                        >
                            {pending ? "Creating Event..." : "Create Event"}
                        </button>
                    </form>
                </section>
            )}
        </main>
    );
}