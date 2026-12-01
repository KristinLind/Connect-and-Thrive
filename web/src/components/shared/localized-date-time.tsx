"use client";

import { useSyncExternalStore } from "react";
import {
    formatDate,
    getLocalTimeZone,
    type DateDisplayMode,
} from "@/lib/dates/format-date";

type LocalizedDateTimeProps = {
    value: string;
    mode?: DateDisplayMode;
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
}: LocalizedDateTimeProps) {
    const isClient = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    if (!isClient) {
        return <span>Loading date...</span>;
    }

    const formattedDate = formatDate(value, {
        locale: Intl.DateTimeFormat().resolvedOptions().locale,
        timeZone: getLocalTimeZone(),
        mode,
    });

    if (formattedDate === "Date unavailable") {
        return <span>{formattedDate}</span>;
    }

    return (
        <time dateTime={value}>
            {formattedDate}
            {mode === "date" ? " (your local date)" : " (your local time)"}
        </time>
    );
}