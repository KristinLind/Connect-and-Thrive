import assert from "node:assert/strict";
import test from "node:test";
import { formatDate, formatEventDate, } from "../src/lib/dates/format-date.ts";
import { convertEventDateToUtc } from "../src/lib/dates/convert-event-date.ts";

const winterDate = "2026-12-06T01:45:00.000Z";
const summerDate = "2026-07-06T01:45:00.000Z";

test("formats Utah winter dates using Mountain Standard Time", () => {
    const result = formatDate(winterDate, {
        locale: "en-US",
        timeZone: "America/Denver",
    });

    assert.match(result, /Dec 5, 2026/);
    assert.match(result, /6:45\s*PM/);
    assert.match(result, /MST/);
});

test("formats Utah summer dates using Mountain Daylight Time", () => {
    const result = formatDate(summerDate, {
        locale: "en-US",
        timeZone: "America/Denver",
    });

    assert.match(result, /Jul 5, 2026/);
    assert.match(result, /7:45\s*PM/);
    assert.match(result, /MDT/);
});

test("formats dates in Togo and handles midnight rollover", () => {
    const result = formatDate(winterDate, {
        locale: "en-US",
        timeZone: "Africa/Lome",
    });

    assert.match(result, /Dec 6, 2026/);
    assert.match(result, /1:45\s*AM/);
    assert.match(result, /GMT|UTC/);
});

test("formats winter dates in France using French regional settings", () => {
    const result = formatDate(winterDate, {
        locale: "fr-FR",
        timeZone: "Europe/Paris",
    });

    assert.match(result, /6 déc\. 2026/);
    assert.match(result, /02:45/);
    assert.match(result, /UTC\+1|GMT\+1/);
});

test("handles summer daylight saving time in France", () => {
    const result = formatDate(summerDate, {
        locale: "fr-FR",
        timeZone: "Europe/Paris",
    });

    assert.match(result, /03:45/);
    assert.match(result, /UTC\+2|GMT\+2/);
});

test("formats dates using German regional settings", () => {
    const result = formatDate(winterDate, {
        locale: "de-DE",
        timeZone: "Europe/Berlin",
    });

    assert.match(result, /6\. Dez\. 2026/);
    assert.match(result, /02:45/);
    assert.match(result, /MEZ|GMT\+1|UTC\+1/);
});

test("formats dates using UTC", () => {
    const result = formatDate(winterDate, {
        locale: "en-US",
        timeZone: "UTC",
    });

    assert.match(result, /Dec 6, 2026/);
    assert.match(result, /1:45\s*AM/);
    assert.match(result, /UTC/);
});

test("date-only mode excludes time information", () => {
    assert.equal(
        formatDate(winterDate, {
            locale: "en-US",
            timeZone: "America/Denver",
            mode: "date",
        }),
        "Dec 5, 2026"
    );
});

test("handles invalid timestamp strings gracefully", () => {
    assert.equal(
        formatDate("invalid-date"),
        "Date unavailable"
    );
});

test("handles invalid Date objects gracefully", () => {
    assert.equal(
        formatDate(new Date(NaN)),
        "Date unavailable"
    );
});

test("handles invalid time zones gracefully", () => {
    assert.equal(
        formatDate(winterDate, {
            timeZone: "Invalid/Timezone",
        }),
        "Date unavailable"
    );
});

test("formatting does not modify the original timestamp", () => {
    const originalDate = new Date(winterDate);
    const originalTimestamp = originalDate.getTime();

    formatDate(originalDate, {
        locale: "en-US",
        timeZone: "America/Denver",
    });

    formatDate(originalDate, {
        locale: "fr-FR",
        timeZone: "Europe/Paris",
    });

    assert.equal(originalDate.getTime(), originalTimestamp);
    assert.equal(originalDate.toISOString(), winterDate);
});

test("displays one time when event and member time zones match", () => {
    const result = formatEventDate(
        winterDate,
        "America/Denver",
        "America/Denver",
        "en-US"
    );

    assert.match(result.eventTime, /Dec 5, 2026/);
    assert.match(result.eventTime, /6:45\s*PM/);
    assert.equal(result.eventTime, result.localTime);
    assert.equal(result.showLocalTime, false);
});

test("displays event and member times across different time zones", () => {
    const result = formatEventDate(
        winterDate,
        "America/Denver",
        "Europe/Paris",
        "en-US"
    );

    assert.match(result.eventTime, /Dec 5, 2026/);
    assert.match(result.eventTime, /6:45\s*PM/);
    assert.match(result.localTime, /Dec 6, 2026/);
    assert.match(result.localTime, /2:45\s*AM/);
    assert.equal(result.showLocalTime, true);
});

test("handles daylight saving time for international events", () => {
    const result = formatEventDate(
        summerDate,
        "America/Denver",
        "Europe/Paris",
        "en-US"
    );

    assert.match(result.eventTime, /7:45\s*PM/);
    assert.match(result.eventTime, /MDT/);
    assert.match(result.localTime, /3:45\s*AM/);
    assert.equal(result.showLocalTime, true);
});

test("preserves member local time for legacy events", () => {
    for (const timeZone of [null, undefined]) {
        const result = formatEventDate(
            winterDate,
            timeZone,
            "America/Denver",
            "en-US"
        );

        assert.equal(result.eventTime, null);
        assert.match(result.localTime, /6:45\s*PM/);
        assert.equal(result.showLocalTime, true);
    }
});

test("falls back safely when the event time zone is invalid", () => {
    const result = formatEventDate(
        winterDate,
        "Invalid/Timezone",
        "America/Denver",
        "en-US"
    );

    assert.equal(result.eventTime, null);
    assert.match(result.localTime, /6:45\s*PM/);
    assert.equal(result.showLocalTime, true);
});

test("handles invalid event timestamps gracefully", () => {
    const result = formatEventDate(
        "invalid-date",
        "America/Denver",
        "Europe/Paris",
        "en-US"
    );

    assert.equal(result.eventTime, null);
    assert.equal(result.localTime, "Date unavailable");
});

test("preserves the original event timestamp", () => {
    const originalDate = new Date(winterDate);
    const originalTimestamp = originalDate.getTime();

    formatEventDate(
        originalDate,
        "America/Denver",
        "Africa/Lome",
        "en-US"
    );

    assert.equal(originalDate.getTime(), originalTimestamp);
    assert.equal(originalDate.toISOString(), winterDate);
});

test("respects international regional formatting", () => {
    const result = formatEventDate(
        winterDate,
        "America/Denver",
        "Europe/Paris",
        "fr-FR"
    );

    assert.match(result.eventTime, /5 déc\. 2026/);
    assert.match(result.eventTime, /18:45/);
    assert.match(result.localTime, /6 déc\. 2026/);
    assert.match(result.localTime, /02:45/);
    assert.equal(result.showLocalTime, true);
});

test("suppresses duplicate formatted times", () => {
    const result = formatEventDate(
        winterDate,
        "Europe/Paris",
        "Europe/Berlin",
        "en-US"
    );

    assert.equal(result.eventTime, result.localTime);
    assert.equal(result.showLocalTime, false);
});

test("preserves event time when the member time zone is invalid", () => {
    const result = formatEventDate(
        winterDate,
        "America/Denver",
        "Invalid/Timezone",
        "en-US"
    );

    assert.match(result.eventTime, /6:45\s*PM/);
    assert.equal(result.localTime, "Date unavailable");
    assert.equal(result.showLocalTime, false);
});

test("converts Utah winter event time to UTC", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-12-05T18:00", "America/Denver"),
        {
            success: true,
            date: "2026-12-06T01:00:00.000Z",
        }
    );
});

test("converts Utah summer event time to UTC", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-07-05T18:00", "America/Denver"),
        {
            success: true,
            date: "2026-07-06T00:00:00.000Z",
        }
    );
});

test("converts France winter event time to UTC", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-12-05T18:00", "Europe/Paris"),
        {
            success: true,
            date: "2026-12-05T17:00:00.000Z",
        }
    );
});

test("converts France summer event time to UTC", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-07-05T18:00", "Europe/Paris"),
        {
            success: true,
            date: "2026-07-05T16:00:00.000Z",
        }
    );
});

test("converts Togo event time to UTC", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-12-05T18:00", "Africa/Lome"),
        {
            success: true,
            date: "2026-12-05T18:00:00.000Z",
        }
    );
});

test("supports half-hour timezone offsets in India", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-12-05T18:00", "Asia/Kolkata"),
        {
            success: true,
            date: "2026-12-05T12:30:00.000Z",
        }
    );
});

test("supports quarter-hour timezone offsets in Nepal", () => {
    assert.deepEqual(
        convertEventDateToUtc("2026-12-05T18:00", "Asia/Kathmandu"),
        {
            success: true,
            date: "2026-12-05T12:15:00.000Z",
        }
    );
});

test("rejects nonexistent daylight saving time", () => {
    const result = convertEventDateToUtc(
        "2026-03-08T02:30",
        "America/Denver"
    );

    assert.equal(result.success, false);
    assert.match(result.error, /ambiguous or unavailable/);
});

test("rejects ambiguous daylight saving time", () => {
    const result = convertEventDateToUtc(
        "2026-11-01T01:30",
        "America/Denver"
    );

    assert.equal(result.success, false);
    assert.match(result.error, /ambiguous or unavailable/);
});

test("rejects an invalid timezone", () => {
    const result = convertEventDateToUtc(
        "2026-12-05T18:00",
        "Invalid/Timezone"
    );

    assert.equal(result.success, false);
    assert.match(result.error, /valid timezone/);
});

test("rejects an invalid calendar date", () => {
    const result = convertEventDateToUtc(
        "2026-02-30T18:00",
        "America/Denver"
    );

    assert.equal(result.success, false);
    assert.match(result.error, /valid event date and time/);
});

test("rejects missing date and time", () => {
    const result = convertEventDateToUtc("", "America/Denver");

    assert.equal(result.success, false);
});

test("rejects missing timezone", () => {
    const result = convertEventDateToUtc("2026-12-05T18:00", "");

    assert.equal(result.success, false);
});

test("rejects a timestamp that already contains a UTC offset", () => {
    const result = convertEventDateToUtc(
        "2026-12-05T18:00Z",
        "America/Denver"
    );

    assert.equal(result.success, false);
});

test("rejects a numeric offset instead of a named timezone", () => {
    const result = convertEventDateToUtc(
        "2026-12-05T18:00",
        "+05:30"
    );

    assert.equal(result.success, false);
});