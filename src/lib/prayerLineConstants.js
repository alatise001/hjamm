export const MEETING_PLATFORMS = [
  {
    value: 'ZOOM',
    label: 'Zoom',
    ctaLabel: 'Join via Zoom',
  },
  {
    value: 'GOOGLE_MEET',
    label: 'Google Meet',
    ctaLabel: 'Join via Google Meet',
  },
  {
    value: 'MICROSOFT_TEAMS',
    label: 'Microsoft Teams',
    ctaLabel: 'Join via Microsoft Teams',
  },
  {
    value: 'OTHER',
    label: 'Other online service',
    ctaLabel: 'Join online',
  },
];

export const MEETING_PLATFORM_VALUES = MEETING_PLATFORMS.map(
  (item) => item.value,
);

const PLATFORM_MAP = Object.fromEntries(
  MEETING_PLATFORMS.map((item) => [item.value, item]),
);

export function meetingPlatformMeta(platform) {
  return (
    PLATFORM_MAP[platform] ?? {
      value: 'OTHER',
      label: 'Online meeting',
      ctaLabel: 'Join online',
    }
  );
}

export function detectMeetingPlatform(url) {
  const value = String(url ?? '').trim().toLowerCase();
  if (!value) return null;
  if (value.includes('zoom.us') || value.includes('zoom.com')) return 'ZOOM';
  if (value.includes('meet.google.com')) return 'GOOGLE_MEET';
  if (
    value.includes('teams.microsoft.com') ||
    value.includes('teams.live.com')
  ) {
    return 'MICROSOFT_TEAMS';
  }
  return null;
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(String(value ?? '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
