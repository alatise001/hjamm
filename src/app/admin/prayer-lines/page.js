import { getAdminPrayerLines } from '@/lib/adminPrayerLines';
import PrayerLinesInbox from '@/components/admin/prayerLinesInbox';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Prayer lines | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const AVAILABILITIES = ['all', 'active', 'inactive'];

export default async function PrayerLinesPage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const availability = AVAILABILITIES.includes(params.availability)
    ? params.availability
    : 'all';
  const search = params.search ?? '';
  const page = Math.max(1, Number(params.page) || 1);

  const notice =
    (params.created || params.updated) && params.name
      ? {
          name: params.name,
          action: params.created ? 'created' : 'updated',
          visibility: params.created || params.updated,
        }
      : null;

  const { lines, total, pageCount, currentPage } =
    await getAdminPrayerLines({ search, availability, page });

  const query = {
    search,
    availability,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <PrayerLinesInbox
          lines={lines}
          total={total}
          pageCount={pageCount}
          currentPage={currentPage}
          params={query}
          notice={notice}
        />
      </div>
    </main>
  );
}