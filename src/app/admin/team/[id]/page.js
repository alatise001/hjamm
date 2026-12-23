import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import { routes } from '@/routes';
import { getAdminTeamMember } from '@/lib/adminTeam';
import EditTeamForm from './form';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function EditTeamPage({ params }) {
  await requireUser();
  const { id } = await params;
  const profile = await getAdminTeamMember(id);

  if (!profile) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminTeam}
          className="flex w-fit items-center gap-[7px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-[14px] text-admin-red" />
          Team and testimonials
        </Link>

        <EditTeamForm profile={profile} />
      </div>
    </main>
  );
}
