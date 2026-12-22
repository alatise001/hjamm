'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { ChevronDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { markSubmissionAsReviewed } from '@/lib/adminSubmissionsActions';

const STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'PRAYED_FOR', label: 'Prayed for' },
  { value: 'HANDLED', label: 'Handled' },
];

const URGENT_OPTIONS = [
  { value: 'false', label: 'Off' },
  { value: 'true', label: 'On' },
];

export default function SubmissionActions({ id, type, urgent }) {
  const [pending, startTransition] = useTransition();

  async function handleReview() {
    startTransition(async () => {
      try {
        await markSubmissionAsReviewed({ id, type });
        toast.success('Marked as reviewed');
      } catch (error) {
        toast.error(error.message ?? 'Review failed');
      }
    });
  }

  return (
    <section className="px-4 py-4 space-y-4">
      <div>
        <p className="font-switzer text-[12px] font-semibold leading-[18px] text-admin-ink mb-2">
          Status
        </p>
        <Select
          defaultValue="NEW"
          onValueChange={() => {}}
        >
          <SelectTrigger
            className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
          >
            <SelectValue placeholder="Select status" />
            <ChevronDown
              className="size-[16px] text-admin-muted"
              aria-hidden="true"
            />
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
        <p className="font-switzer text-[12px] font-semibold leading-[18px] text-admin-ink mb-2">
          Urgent flag
        </p>
        <Select
          defaultValue={urgent ? 'true' : 'false'}
          onValueChange={() => {}}
        >
          <SelectTrigger
            className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
          >
            <SelectValue placeholder="Select urgency" />
            <ChevronDown
              className="size-[16px] text-admin-muted"
              aria-hidden="true"
            />
          </SelectTrigger>
          <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
            {URGENT_OPTIONS.map((option) => (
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

      <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
        Mark as handled after the team follows up.
      </p>

      <Button
        type="button"
        onClick={handleReview}
        className="w-full h-[38px] rounded-[7px] bg-admin-red px-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
      >
        Save changes
      </Button>
    </section>
  );
}
