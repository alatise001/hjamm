'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { updateSubmission } from '@/lib/adminSubmissionsActions';

const STATUS_LABELS = {
  NEW: 'New',
  PRAYED_FOR: 'Prayed for',
  IN_PROGRESS: 'In progress',
  HANDLED: 'Handled',
};
const STATUS_OPTIONS = {
  prayer: ['NEW', 'PRAYED_FOR', 'HANDLED'],
  volunteer: ['NEW', 'IN_PROGRESS', 'HANDLED'],
  registration: ['NEW', 'IN_PROGRESS', 'HANDLED'],
};

export default function SubmissionActions({
  id,
  type,
  currentStatus,
  urgent = false,
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [isUrgent, setIsUrgent] = useState(Boolean(urgent));
  const [pending, setPending] = useState(false);

  async function handleSave() {
    setPending(true);
    const formData = new FormData();
    formData.set('id', id);
    formData.set('type', type);
    formData.set('status', status);
    if (type === 'prayer') formData.set('urgent', String(isUrgent));
    const result = await updateSubmission(null, formData);
    setPending(false);
    if (!result.ok) {
      toast.error(result.message || 'Unable to save changes.');
      return;
    }
    toast.success('Submission updated.');
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4 p-[15px_17px]">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="submission-status"
          className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
        >
          Status
        </label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger
            id="submission-status"
            className="h-[39px] w-full rounded-[6px] border-admin-border bg-white px-[10px] font-switzer text-[13px] text-admin-muted"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS[type].map((value) => (
              <SelectItem key={value} value={value}>
                {STATUS_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {type === 'prayer' && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="submission-urgent"
            className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
          >
            Flag as urgent
          </label>
          <div className="flex items-center gap-2">
            <Switch
              id="submission-urgent"
              checked={isUrgent}
              onCheckedChange={setIsUrgent}
            />
            <span className="font-switzer text-[12px] text-admin-muted">
              {isUrgent ? 'On' : 'Off'}
            </span>
          </div>
          <p className="font-switzer text-[11px] leading-[16px] text-admin-muted">
            {type === 'prayer'
              ? 'Available statuses: New, Prayed for, Handled.'
              : 'Mark as handled after the team follows up.'}
          </p>
        </div>
      )}

      {type !== 'prayer' && (
        <p className="font-switzer text-[11px] leading-[16px] text-admin-muted">
          Mark as handled after the team follows up.
        </p>
      )}

      <Button
        type="button"
        variant="admin"
        size="sm"
        disabled={pending}
        onClick={handleSave}
        className="w-full"
      >
        {pending ? 'Saving…' : 'Save changes'}
      </Button>
    </div>
  );
}
