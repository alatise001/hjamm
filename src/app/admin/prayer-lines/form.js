'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { createPrayerLine, updatePrayerLine } from '@/lib/adminPrayerLinesActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import SectionCard from '@/components/admin/sectionCard';

const FREQUENCY_OPTIONS = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
];

const AVAILABILITY_OPTIONS = [
  { value: 'false', label: 'Off' },
  { value: 'true', label: 'On' },
];

const EMPTY = {
  name: '',
  frequency: 'DAILY',
  dialNumber: '',
  accessCode: '',
  isActive: false,
};

function inputClassName(invalid) {
  return `rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px] ${
    invalid
      ? 'bg-[#FCF1EE] border-[#A73B36]'
      : 'border border-admin-border bg-white'
  }`;
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-5">
      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
        {label}
      </label>
      {children}
      {error && (
        <p className="font-switzer text-[13px] font-semibold leading-[17px] text-[#8F2825]">
          {error}
        </p>
      )}
    </div>
  );
}

export default function PrayerLineForm({
  line,
  action,
  description,
  availabilityNote,
}) {
  const isEdit = Boolean(line);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(false);
  const [demoLoaded, setDemoLoaded] = useState(false);
  const [values, setValues] = useState(line ?? EMPTY);

  function setField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function loadSampleValues() {
    setValues({
      name: 'Saturday Rosary',
      frequency: 'WEEKLY',
      dialNumber: '+234 80A 01',
      accessCode: '4211',
      isActive: false,
    });
    setErrors({});
    setMessage(null);
    setDemoLoaded(true);
  }

  function resetDemo() {
    setValues(EMPTY);
    setErrors({});
    setMessage(null);
    setDemoLoaded(false);
  }

  function useValidDialInNumber() {
    setValues((prev) => ({ ...prev, dialNumber: '+234 800 000 0104' }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.dialNumber;
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setPending(true);
    const formData = new FormData(e.currentTarget);
    const result = await action(null, formData);
    setPending(false);

    if (result.ok) {
      setErrors({});
      setMessage(null);
    } else {
      setErrors(result.fieldErrors ?? {});
      setMessage(result.message ?? null);
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <section className="flex items-center gap-7">
          <ArrowLeft className="size-[14px] text-admin-red" aria-hidden="true" />
          <Link
            href={routes.adminPrayerLines}
            className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-red"
          >
            Prayer lines
          </Link>
        </section>

        <section className="mt-[19px] flex items-center justify-between gap-12">
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
              {isEdit ? 'Edit prayer line' : 'Add prayer line'}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              {description ?? 'Create a new dial-in listing for the Live Prayers page.'}
            </p>
          </div>
          <div className="flex items-center gap-7 shrink-0">
            <Button variant="admin-outline" size="sm" asChild>
              <Link href={routes.adminPrayerLines}>Cancel</Link>
            </Button>
<Button variant="admin" size="sm" type="submit" disabled={pending}>
                {pending ? 'Saving…' : isEdit ? 'Save changes' : 'Add prayer line'}
              </Button>
          </div>
        </section>

        <form action={handleSubmit} className="mt-[19px] flex flex-col gap-6">
          {line ? <input type="hidden" name="prayerLineId" value={line.id} /> : null}

          {Object.keys(errors).length > 0 && (
            <section className="flex items-center gap-[11px] rounded-[7px] px-[13px] py-[11px] bg-[#FCF1EE] border border-[#EAC1BA]">
              <section className="flex items-center gap-2 rounded-full px-2 py-[7px] bg-[#8F2825]">
                <span className="font-switzer text-[12px] font-semibold leading-[17px] text-white">
                  !
                </span>
              </section>
              <div className="flex flex-col gap-2">
                <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
                  Couldn’t add this prayer line
                </p>
                <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
                  Fix the {Object.keys(errors).length} highlighted fields and try again.
                </p>
              </div>
            </section>
          )}

          {message && !Object.keys(errors).length && (
            <section className="flex items-center gap-7 rounded-[7px] px-[13px] py-[10px] bg-[#F9E6E3] text-[#722F2F]">
              <span className="font-switzer text-[12px] leading-[17px]">{message}</span>
            </section>
          )}

          <section className="flex gap-[15px]">
            <div className="flex-1 flex flex-col gap-13 min-w-0">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-12">
                  <div className="flex flex-col gap-4">
                    <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                      Dial-in details
                    </h2>
                    <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                      Fields marked * are required.
                    </p>
                  </div>

                  <div className="flex flex-col gap-5">
                    <Field label="Prayer line name *" error={errors.name}>
                      <Input
                        name="name"
                        value={values.name}
                        onChange={(event) => setField('name', event.target.value)}
                        placeholder="e.g. Evening Rosary"
                        className={inputClassName(!!errors.name)}
                      />
                    </Field>
                  </div>

                  <div className="flex flex-col gap-5">
                    <Field label="Frequency *" error={errors.frequency}>
                      <Select
                        value={values.frequency}
                        onValueChange={(value) => setField('frequency', value)}
                      >
                        <SelectTrigger
                          className={`w-full rounded-[6px] px-[10px] py-[9px] font-switzer text-[13px] leading-[17px] text-admin-ink ${errors.frequency ? 'border border-[#A73B36] bg-[#FCF1EE]' : 'border border-admin-border bg-white'}`}
                        >
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                          {FREQUENCY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value} className="text-admin-ink">
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <div className="flex gap-12">
                    <div className="flex-1 flex flex-col gap-5">
                      <Field label="Dial-in number *" error={errors.dialNumber}>
                        <div className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px]">
                          <Input
                            name="dialNumber"
                            value={values.dialNumber}
                            onChange={(event) => setField('dialNumber', event.target.value)}
                            placeholder="+234 …"
                            className="flex-1 px-0 py-0 border-0 bg-transparent shadow-none outline-none focus-visible:ring-0"
                          />
                        </div>
                      </Field>
                    </div>
                    <div className="flex-1 flex flex-col gap-5">
                      <Field label="Access code" error={errors.accessCode}>
                        <div className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px]">
                          <Input
                            name="accessCode"
                            value={values.accessCode}
                            onChange={(event) => setField('accessCode', event.target.value)}
                            placeholder="e.g. 4210"
                            className="flex-1 px-0 py-0 border-0 bg-transparent shadow-none outline-none focus-visible:ring-0"
                          />
                        </div>
                      </Field>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="shrink-0 w-[292px] flex flex-col gap-13">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-12">
                  <div className="flex flex-col gap-4">
                    <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                      Availability
                    </h2>
                  </div>

                  <div className="flex flex-col gap-5">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                      Show on Live Prayers
                    </label>
                    <div className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px]">
                      <Select
                        value={String(values.isActive)}
                        onValueChange={(value) => setField('isActive', value === 'true')}
                      >
                        <SelectTrigger
                          className="flex-1 border-0 bg-transparent px-0 py-0 shadow-none outline-none focus-visible:ring-0 font-switzer text-[13px] leading-[17px] text-admin-ink"
                        >
                          <SelectValue placeholder="Select availability" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                          {AVAILABILITY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value} className="text-admin-ink">
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    {availabilityNote ?? 'The new line is off by default. Switch it on when it is ready to appear on Live Prayers.'}
                  </p>
                </div>
              </SectionCard>

              <SectionCard className="p-[13px_14px] bg-[#F5F1ED] border border-admin-border rounded-[8px]">
                <div className="flex flex-col gap-2">
                  <p className="font-switzer text-[10px] font-semibold tracking-[0.09em] leading-[14px] text-admin-muted">
                    PROTOTYPE DEMO
                  </p>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    {demoLoaded && Object.keys(errors).length > 0
                      ? 'Use the sample corrections to see errors clear as each field is fixed.'
                      : demoLoaded
                      ? 'Submit to continue to the existing success screen.'
                      : 'Submit the empty form to see required-field errors.'}
                  </p>
                  {demoLoaded && Object.keys(errors).length > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={useValidDialInNumber}
                        className="flex w-full items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red hover:bg-admin-panel"
                      >
                        Use valid dial-in number
                      </button>
                      <button
                        type="button"
                        onClick={resetDemo}
                        className="flex w-full items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red hover:bg-admin-panel"
                      >
                        Reset demo
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={demoLoaded ? resetDemo : loadSampleValues}
                      className="flex w-full items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red hover:bg-admin-panel"
                    >
                      {demoLoaded ? 'Reset demo' : 'Load invalid sample'}
                    </button>
                  )}
                </div>
              </SectionCard>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}