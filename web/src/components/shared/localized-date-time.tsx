
"use client";

import { useSyncExternalStore } from "react";
import {
    formatDate,
    formatEventDate,
    getLocalTimeZone,
    type DateDisplayMode,
} from "@/lib/dates/format-date";

type LocalizedDateTimeProps = {
    value: string;
    mode?: DateDisplayMode;
    eventTimeZone?: string | null;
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

export function LocalizedDateTime({
    value,
    mode = "dateTime",
    eventTimeZone,
}: LocalizedDateTimeProps) {
    const isClient = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    if (!isClient) {
        return <span>Loading date...</span>;
    }

    const locale = Intl.DateTimeFormat()
        .resolvedOptions().locale;

    const localTimeZone = getLocalTimeZone();

    if (mode === "dateTime" && eventTimeZone) {
        const result = formatEventDate(
            value,
            eventTimeZone,
            localTimeZone,
            locale
        );

        if (result.eventTime !== null) {
            return (
                <time dateTime={value}>
                    {result.eventTime} (event local time)
                    {result.showLocalTime && (
                        <> ({result.localTime} your local time)</>
                    )}
                </time>
            );
        }
    }

    const formattedDate = formatDate(value, {
        locale,
        timeZone: localTimeZone,
        mode,
    });

    if (formattedDate === "Date unavailable") {
        return <span>{formattedDate}</span>;
    }

    return (
        <time dateTime={value}>
            {formattedDate}
            {mode === "date"
                ? " (your local date)"
                : " (your local time)"}
        </time>
    );
}