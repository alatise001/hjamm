const NOW = new Date();

function pad(n) {
  return String(n).padStart(2, '0');
}

function iso(offsetDays, offsetHours = 0) {
  const d = new Date(NOW);
  d.setDate(d.getDate() + offsetDays);
  d.setHours(d.getHours() + offsetHours);
  return d.toISOString();
}

export const events = [
  {
    id: 'evt-00000001',
    title: 'Sample Sunday Worship',
    slug: 'sample-sunday-worship',
    category: 'LITURGICAL',
    summary: 'A weekly worship gathering for the community.',
    description: 'Join us for our weekly Sunday worship service in the main hall.',
    startDate: iso(7, 9),
    endDate: iso(7, 11),
    venue: 'Main Sanctuary',
    fee: 0,
    currency: 'NGN',
    capacity: 120,
    registrationUrl: null,
    bannerImageUrl: null,
    status: 'PUBLISHED',
    publishedAt: iso(-30),
    deletedAt: null,
    createdAt: iso(-40),
    updatedAt: iso(-40),
  },
  {
    id: 'evt-00000002',
    title: 'Youth Prayer Retreat',
    slug: 'youth-prayer-retreat',
    category: 'RETREAT',
    summary: 'A weekend retreat for young people.',
    description: 'A quiet weekend away focused on prayer and fellowship for youth.',
    startDate: iso(21, 10),
    endDate: iso(23, 16),
    venue: 'Hilltop Centre',
    fee: 5000,
    currency: 'NGN',
    capacity: 40,
    registrationUrl: 'https://example.test/retreat',
    bannerImageUrl: null,
    status: 'DRAFT',
    publishedAt: null,
    deletedAt: null,
    createdAt: iso(-20),
    updatedAt: iso(-20),
  },
  {
    id: 'evt-00000003',
    title: 'Christmas Carol Service',
    slug: 'christmas-carol-service',
    category: 'CONVENTION',
    summary: 'Annual carol service with readings and music.',
    description: 'Celebrate the season with carols, scripture readings and fellowship.',
    startDate: iso(45, 17),
    endDate: iso(45, 19),
    venue: 'Main Sanctuary',
    fee: 0,
    currency: 'NGN',
    capacity: 200,
    registrationUrl: null,
    bannerImageUrl: null,
    status: 'PUBLISHED',
    publishedAt: iso(-10),
    deletedAt: null,
    createdAt: iso(-15),
    updatedAt: iso(-15),
  },
  {
    id: 'evt-00000004',
    title: 'Easter Convention 2027',
    slug: 'easter-convention-2027',
    category: 'CONVENTION',
    summary: 'Three-day teaching and worship convention.',
    description: 'Guest ministers and worship teams over the Easter weekend.',
    startDate: iso(60, 9),
    endDate: iso(62, 15),
    venue: 'Convention Grounds',
    fee: 2000,
    currency: 'NGN',
    capacity: 300,
    registrationUrl: 'https://example.test/convention',
    bannerImageUrl: null,
    status: 'ARCHIVED',
    publishedAt: iso(-90),
    deletedAt: null,
    createdAt: iso(-100),
    updatedAt: iso(-90),
  },
];

export async function getAdminEvents() {
  return events.map((event) => ({ ...event, id: String(event.id) }));
}

export async function getAdminEvent(id) {
  const event = events.find((e) => String(e.id) === String(id));
  if (!event) return null;
  return {
    ...event,
    id: String(event.id),
    startDate: event.startDate,
    endDate: event.endDate ?? '',
    updatedAt: event.updatedAt,
  };
}
