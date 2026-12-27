"use client";

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { days, months, years } from '@/lib/date';

export default function DateSelect({ selectedDate }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [year, monthNumber, day] = /^\d{4}-\d{2}-\d{2}$/.test(
    selectedDate ?? '',
  )
    ? selectedDate.split('-')
    : ['', '', ''];
  const month = monthNumber ? months[Number(monthNumber) - 1] : '';
  const [values, setValues] = useState({ day, month, year });

  function navigate(nextValues = values) {
    if (!nextValues.day || !nextValues.month || !nextValues.year) return;
    const nextMonth = months.indexOf(nextValues.month) + 1;
    const nextDate = `${nextValues.year}-${String(nextMonth).padStart(2, '0')}-${nextValues.day}`;
    startTransition(() => {
      router.replace(`/?date=${nextDate}#schedule`, { scroll: false });
    });
  }

  function setValue(key, value) {
    const nextValues = { ...values, [key]: value };
    setValues(nextValues);
    navigate(nextValues);
  }

  function shiftDate(amount) {
    const date = new Date(`${selectedDate}T12:00:00`);
    date.setDate(date.getDate() + amount);
    const nextDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    startTransition(() => {
      router.replace(`/?date=${nextDate}#schedule`, { scroll: false });
    });
  }

  return (
    <div
      className="flex h-[39px] w-fit max-w-full shrink-0 items-center gap-1 rounded-[12px] border border-[#2C2C2C30] bg-white px-1.5 sm:gap-2 sm:px-2"
      aria-busy={pending}
    >
      <button
        type="button"
        onClick={() => shiftDate(-1)}
        className="rounded-md p-1 text-[#2C2C2C] hover:bg-[#F5F1ED]"
        aria-label="Previous day"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
        <DateSelectField
          value={values.day}
          placeholder="DD"
          options={days}
          onChange={(value) => setValue('day', value)}
          label="Day"
        />
        <DateSelectField
          value={values.month}
          placeholder="Month"
          options={months}
          onChange={(value) => setValue('month', value)}
          label="Month"
        />
        <DateSelectField
          value={values.year}
          placeholder="YYYY"
          options={years}
          onChange={(value) => setValue('year', value)}
          label="Year"
        />
      </div>
      <button
        type="button"
        onClick={() => shiftDate(1)}
        className="rounded-md p-1 text-[#2C2C2C] hover:bg-[#F5F1ED]"
        aria-label="Next day"
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

function DateSelectField({ value, placeholder, options, onChange, label }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className="h-7 w-fit gap-1 border-0 bg-transparent px-1 font-switzer text-[12px] shadow-none"
        aria-label={label}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
