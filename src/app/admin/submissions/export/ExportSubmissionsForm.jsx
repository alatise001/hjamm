'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { exportSubmissionsCsv } from '@/lib/adminSubmissionsActions';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All submission types' },
  { value: 'prayer', label: 'Prayer requests' },
  { value: 'volunteer', label: 'Volunteer applications' },
  { value: 'registration', label: 'Event registrations' },
];
const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'NEW', label: 'New' },
  { value: 'PRAYED_FOR', label: 'Prayed for' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'HANDLED', label: 'Handled' },
];
const DATE_OPTIONS = [
  { value: 'all', label: 'All dates' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
];

export default function ExportSubmissionsForm({ initialType = 'all', initialStatus = 'all' }) {
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState(initialStatus);
  const [days, setDays] = useState('all');
  const [pending, setPending] = useState(false);

  async function handleDownload() {
    setPending(true);
    const result = await exportSubmissionsCsv({ type, status, days });
    setPending(false);
    if (!result.ok) {
      toast.error(result.message || 'Export failed.');
      return;
    }

    const url = URL.createObjectURL(
      new Blob([result.csv], { type: 'text/csv;charset=utf-8' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = result.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success('CSV downloaded.');
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminSubmissions}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <span>←</span>
          Submissions inbox
        </Link>

        <section className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Export submissions
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Choose which records to include in the CSV.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="admin-outline" size="sm">
              <Link href={routes.adminSubmissions}>Cancel</Link>
            </Button>
            <Button
              type="button"
              variant="admin"
              size="sm"
              disabled={pending}
              onClick={handleDownload}
            >
              {pending ? 'Preparing…' : 'Download CSV'}
            </Button>
          </div>
        </section>

        <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 rounded-[9px] border border-admin-border bg-white p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Export options
            </h2>
            <div className="mt-3 flex flex-col gap-4">
              <Filter
                label="Submission type"
                value={type}
                onChange={setType}
                options={TYPE_OPTIONS}
              />
              <Filter
                label="Status"
                value={status}
                onChange={setStatus}
                options={STATUS_OPTIONS}
              />
              <Filter
                label="Date range"
                value={days}
                onChange={setDays}
                options={DATE_OPTIONS}
              />
            </div>
          </div>
          <aside className="w-full rounded-[9px] border border-admin-border bg-white p-[15px_17px] lg:w-[292px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Private data
            </h2>
            <p className="mt-3 font-switzer text-[13px] leading-[18px] text-admin-muted">
              The export may contain personal information. Share it only with
              authorised HJAMM staff and store it securely.
            </p>
          </aside>
        </section>
      </div>
    </main>
  );
}

function Filter({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-switzer text-[12px] font-semibold text-admin-ink">
        {label}
      </span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-[39px] w-full rounded-[6px] border-admin-border bg-white px-[10px] font-switzer text-[13px] text-admin-muted">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
