'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All submission types' },
  { value: 'prayer', label: 'Prayer requests' },
  { value: 'volunteer', label: 'Volunteer applications' },
  { value: 'registration', label: 'Event registrations' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'urgent', label: 'Urgent' },
];

const DATE_OPTIONS = [
  { value: 'all', label: 'All dates' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom range' },
];

export default function ExportSubmissionsPage() {
  const router = useRouter();
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  async function handleDownload() {
    const params = new URLSearchParams();
    if (type !== 'all') params.set('tab', type);
    if (status !== 'all') params.set('status', status);
    if (dateRange !== 'all') params.set('dateRange', dateRange);

    try {
      const response = await fetch(`/api/admin/submissions/export?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'submissions.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href="/admin/submissions"
          className="inline-flex items-center gap-7 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <span>←</span>
          Submissions inbox
        </Link>

        <section className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-3">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Export submissions
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Choose which records to include in the CSV.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="h-[38px] rounded-[7px] border border-admin-border bg-white px-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDownload}
              className="h-[38px] rounded-[7px] bg-admin-red px-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
            >
              Download CSV
            </Button>
          </div>
        </section>

        <section className="mt-4 flex gap-15">
          <div className="min-w-0 flex-1 flex-col gap-13">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Export options
              </h2>

              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Submission type
                  </p>
                  <Select
                    value={type}
                    onValueChange={setType}
                  >
                    <SelectTrigger
                      className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
                    >
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                      {TYPE_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-admin-ink"
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Status
                  </p>
                  <Select
                    value={status}
                    onValueChange={setStatus}
                  >
                    <SelectTrigger
                      className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-admin-ink"
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Date range
                  </p>
                  <Select
                    value={dateRange}
                    onValueChange={setDateRange}
                  >
                    <SelectTrigger
                      className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
                    >
                      <SelectValue placeholder="Select date range" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                      {DATE_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-admin-ink"
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>
          </div>

          <aside className="shrink-0 w-[292px]">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Private data
              </h2>
              <p className="font-switzer text-[13px] leading-[18px] text-admin-muted">
                The export may contain personal information. Share it only with authorised HJAMM staff and store it
                securely.
              </p>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
