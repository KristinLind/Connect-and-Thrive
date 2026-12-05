import { Temporal } from "@js-temporal/polyfill";

export type EventDateConversionResult =
    | { success: true; date: string }
    | { success: false; error: string };

/**
 * Converts an event's local date and time into a UTC timestamp
 * using the selected event timezone.
 */
export function convertEventDateToUtc(
    localDateTime: string,
    timeZone: string
): EventDateConversionResult {
    if (!localDateTime || !timeZone) {
        return {
            success: false,
            error: "Please select an event date, time, and timezone.",
        };
    }

    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localDateTime)) {
        return {
            success: false,
            error: "Please enter a valid event date and time.",
        };
    }

    try {
        new Intl.DateTimeFormat("en-US", { timeZone });

        if (/^[+-]/.test(timeZone)) {
            throw new RangeError("Invalid named timezone");
        }
    } catch {
        return {
            success: false,
            error: "Please select a valid timezone.",
        };
    }

    let eventDate: Temporal.PlainDateTime;

    try {
        eventDate = Temporal.PlainDateTime.from(localDateTime, {
            overflow: "reject",
        });
    } catch {
        return {
            success: false,
            error: "Please enter a valid event date and time.",
        };
    }

    try {
        const zonedDate = eventDate.toZonedDateTime(timeZone, {
            disambiguation: "reject",
        });

        return {
            success: true,
            date: zonedDate.toInstant().toString({
                smallestUnit: "millisecond",
            }),
        };
    } catch {
        return {
            success: false,
            error:
                "This local time is ambiguous or unavailable in the selected timezone. Please choose a different time.",
        };
    }
}