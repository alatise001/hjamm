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

const years = [
    "2024", "2025", "2026", "2027", "2028", "2029"
];

export { days, months, years };

export function formatDate(value) {
    return new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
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
        timeZone: 'Africa/Lagos',
    };

    if (date >= startOfToday) {
        return `Today · ${new Intl.DateTimeFormat('en-US', timeFormat).format(date)}`;
    }

    if (date >= startOfYesterday) {
        return `Yesterday · ${new Intl.DateTimeFormat('en-US', timeFormat).format(date)}`;
    }

    return formatDate(date);
}
