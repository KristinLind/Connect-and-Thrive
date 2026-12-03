"use client";

import { useSyncExternalStore } from "react";
import { getLocalTimeZone } from "@/lib/dates/format-date";

type TimeZoneSelectProps = {
    value: string;
    onChange: (timeZone: string) => void;
    id?: string;
    name?: string;
    required?: boolean;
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

export function TimeZoneSelect({
    value,
    onChange,
    id = "event-time-zone",
    name = "timeZone",
    required = true,
}: TimeZoneSelectProps) {
    const isClient = useSyncExternalStore(
        subscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const supportedTimeZones = isClient
    ? typeof Intl.supportedValuesOf === "function"
        ? Intl.supportedValuesOf("timeZone")
        : [
            "America/Denver",
            "America/Los_Angeles",
            "America/Chicago",
            "America/New_York",
            "Europe/London",
            "Europe/Paris",
            "Europe/Berlin",
            "Africa/Lome",
            "Asia/Kolkata",
            "Asia/Kathmandu",
            "Asia/Tokyo",
            "Australia/Sydney",
        ]
    : [];

    const timeZones = isClient
        ? Array.from(
            new Set([
                "UTC",
                "Africa/Lome",
                getLocalTimeZone(),
                ...(value ? [value] : []),
                ...supportedTimeZones,
            ])
        ).sort()
        : [];

    return (
        <select
            id={id}
            name={name}
            value={value}
            onChange={(event) =>
                onChange(event.target.value)
            }
            required={required}
            disabled={!isClient}
        >
            <option value="">
                {isClient
                    ? "Select a time zone"
                    : "Loading time zones..."}
            </option>

            {timeZones.map((timeZone) => (
                <option key={timeZone} value={timeZone}>
                    {timeZone
                        .replaceAll("_", " ")
                        .replaceAll("/", " / ")}
                </option>
            ))}
        </select>
    );
}