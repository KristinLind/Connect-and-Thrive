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

    const timeZones = isClient
        ? Array.from(
            new Set([
                "UTC",
                getLocalTimeZone(),
                ...(value ? [value] : []),
                ...Intl.supportedValuesOf("timeZone"),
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