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

export type EventDateDisplay = {
    eventTime: string | null;
    localTime: string;
    showLocalTime: boolean;
};

/**
 * Formats an event in its original time zone and the
 * member's local time zone without changing its timestamp.
 *
 * Existing events without a known time zone continue
 * to display the member's local time.
 */
export function formatEventDate(
    value: string | Date,
    eventTimeZone: string | null | undefined,
    localTimeZone: string,
    locale?: string | string[]
): EventDateDisplay {
    const localTime = formatDate(value, {
        locale,
        timeZone: localTimeZone,
    });

    if (!eventTimeZone) {
        return {
            eventTime: null,
            localTime,
            showLocalTime: true,
        };
    }

    const eventTime = formatDate(value, {
        locale,
        timeZone: eventTimeZone,
    });

    if (eventTime === "Date unavailable") {
        return {
            eventTime: null,
            localTime,
            showLocalTime: true,
        };
    }

    return {
        eventTime,
        localTime,
        showLocalTime:
            localTime !== "Date unavailable" &&
            eventTime !== localTime,
    };
}