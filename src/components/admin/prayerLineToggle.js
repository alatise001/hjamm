'use client';

import { useState } from 'react';

import { Switch } from '@/components/ui/switch';
import { togglePrayerLineActive } from '@/lib/adminPrayerLinesActions';

export default function PrayerLineToggle({ lineId, isActive }) {
  const [checked, setChecked] = useState(Boolean(isActive));
  const [pending, setPending] = useState(false);

  async function handleChange(nextChecked) {
    setChecked(nextChecked);
    setPending(true);

    try {
      await togglePrayerLineActive(lineId, nextChecked);
    } catch {
      setChecked(Boolean(isActive));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-8">
      <Switch
        checked={checked}
        disabled={pending}
        aria-label={`Toggle availability for prayer line ${lineId}`}
        onCheckedChange={handleChange}
      />
      <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
        {checked ? 'On' : 'Off'}
      </span>
    </div>
  );
}