const days = [
    "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
    "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
    "21", "22", "23", "24", "25", "26", "27", "28", "29", "30",
    "31"
];

const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 6 }, (_, index) =>
    String(currentYear - 1 + index),
);

export { days, months, years };

export const EVENT_TIME_ZONE = 'Africa/Lagos';
export const SCHEDULE_TIME_ZONE = 'America/New_York';
export const SCHEDULE_TIME_ZONES = [
    { value: 'America/New_York', label: 'Eastern Time · ET' },
    { value: 'America/Chicago', label: 'Central Time · CT' },
    { value: 'America/Denver', label: 'Mountain Time · MT' },
    { value: 'America/Los_Angeles', label: 'Pacific Time · PT' },
    { value: 'Africa/Lagos', label: 'West Africa Time · WAT' },
    { value: 'Europe/London', label: 'London · GMT/BST' },
    { value: 'Europe/Paris', label: 'Central Europe · CET/CEST' },
    { value: 'Asia/Dubai', label: 'Gulf Standard Time · GST' },
    { value: 'Asia/Kolkata', label: 'India Standard Time · IST' },
    { value: 'Asia/Singapore', label: 'Singapore Time · SGT' },
    { value: 'Australia/Sydney', label: 'Sydney · AEST/AEDT' },
    { value: 'UTC', label: 'Coordinated Universal Time · UTC' },
];

export function currentScheduleDate() {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', {
            timeZone: SCHEDULE_TIME_ZONE,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        })
            .formatToParts(new Date())
            .map(({ type, value }) => [type, value]),
    );
    return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatScheduleTime(value, timeZone) {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone,
    }).format(new Date(value));
}

export function formatDate(value) {
    return new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatEventDate(value) {
    return new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: EVENT_TIME_ZONE,
    }).format(new Date(value));
}

export function formatEventTime(value) {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: EVENT_TIME_ZONE,
    }).format(new Date(value));
}

export function toEventDateTimeInput(value) {
    if (!value) return '';

    const parts = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: EVENT_TIME_ZONE,
    }).formatToParts(new Date(value));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

    return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export function parseEventDateTime(value) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;

    const date = new Date(`${value}:00+01:00`);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function getEventMonthKey(value) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        timeZone: EVENT_TIME_ZONE,
    }).formatToParts(new Date(value));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}`;
}

export function formatSubmissionTime(value) {
    const date = new Date(value);
    const today = new Date();
    const startOfToday = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
    );
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    const timeFormat = {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: EVENT_TIME_ZONE,
    };

    if (date >= startOfToday) {
        return `Today · ${new Intl.DateTimeFormat('en-US', timeFormat).format(date)}`;
    }

    if (date >= startOfYesterday) {
        return `Yesterday · ${new Intl.DateTimeFormat('en-US', timeFormat).format(date)}`;
    }

    return formatDate(date);
}
