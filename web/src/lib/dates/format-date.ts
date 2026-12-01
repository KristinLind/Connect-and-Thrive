export type DateDisplayMode = "date" | "dateTime";

export type DateFormatOptions = {
    locale?: string | string[];
    timeZone?: string;
    mode?: DateDisplayMode;
};

/**
 * Formats an existing timestamp using the requested
 * locale and time zone without changing the stored value.
 */
export function formatDate(
    value: string | Date,
    {
        locale,
        timeZone,
        mode = "dateTime",
    }: DateFormatOptions = {}
): string {
    const date = typeof value === "string"
        ? new Date(value)
        : value;

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone,
    };

    if (mode === "dateTime") {
        options.hour = "numeric";
        options.minute = "2-digit";
        options.timeZoneName = "short";
    }

    try {
        return new Intl.DateTimeFormat(
            locale,
            options
        ).format(date);
    } catch {
        return "Date unavailable";
    }
}

/**
 * Returns the time zone configured on the user's device.
 * Call this from the browser.
 */
export function getLocalTimeZone(): string {
    return Intl.DateTimeFormat()
        .resolvedOptions().timeZone;
}