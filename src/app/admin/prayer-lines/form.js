'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import { routes } from '@/routes';
import {
  detectMeetingPlatform,
  MEETING_PLATFORMS,
} from '@/lib/prayerLineConstants';
import MeetingPlatformIcon from '@/components/meetingPlatformIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import SectionCard from '@/components/admin/sectionCard';

const AVAILABILITY_OPTIONS = [
  { value: 'false', label: 'Off' },
  { value: 'true', label: 'On' },
];

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted shadow-none';
const labelClass =
  'font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink';
const errorClass =
  'font-switzer text-[12px] font-semibold leading-[17px] text-admin-error-text';

function EMPTY(line) {
  return {
    name: line?.name ?? '',
    scheduleNote: line?.scheduleNote ?? line?.frequencyLabel ?? '',
    dialNumber: line?.dialNumber ?? '',
    accessCode: line?.accessCode ?? '',
    meetingPlatform: line?.meetingPlatform ?? 'NONE',
    meetingUrl: line?.meetingUrl ?? '',
    isActive: line?.isActive ?? false,
    sortOrder: line?.sortOrder ?? 0,
  };
}

function inferFrequency(scheduleNote) {
  const text = String(scheduleNote ?? '').toLowerCase();
  if (
    text.includes('month') ||
    text.includes('1st') ||
    text.includes('first ')
  ) {
    return 'MONTHLY';
  }
  if (text.includes('daily') || text.includes('every day')) return 'DAILY';
  return 'WEEKLY';
}

function FormField({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      {children}
      {error && <p className={errorClass}>{error}</p>}
    </div>
  );
}

export default function PrayerLineForm({
  line,
  action,
  description,
  availabilityNote,
}) {
  const router = useRouter();
  const formRef = useRef(null);
  const isEdit = Boolean(line);
  const [values, setValues] = useState(() => EMPTY(line));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [demoState, setDemoState] = useState('initial');

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function loadInvalidSample() {
    setValues({
      name: '',
      scheduleNote: '',
      dialNumber: '+234 80A 01',
      accessCode: '4211',
      meetingPlatform: 'NONE',
      meetingUrl: '',
      isActive: false,
      sortOrder: 0,
    });
    setErrors({
      name: 'Enter a prayer line name.',
      scheduleNote: 'Enter when the prayer line meets.',
      dialNumber: 'Enter the dial-in number.',
    });
    setMessage('');
    setDemoState('invalid');
  }

  function correctSample() {
    setValues({
      name: 'Saturday Rosary',
      scheduleNote: 'Saturdays at 8:00 PM',
      dialNumber: '+234 800 000 0104',
      accessCode: '4211',
      meetingPlatform: 'NONE',
      meetingUrl: '',
      isActive: false,
      sortOrder: 0,
    });
    setErrors({});
    setMessage('');
    setDemoState('corrected');
  }

  function resetDemo() {
    setValues(EMPTY());
    setErrors({});
    setMessage('');
    setDemoState('initial');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setMessage('');
    const formData = new FormData(event.currentTarget);
    if (line) formData.set('prayerLineId', line.id);
    formData.set('frequency', inferFrequency(values.scheduleNote));
    formData.set('scheduleNote', values.scheduleNote);
    formData.set(
      'meetingPlatform',
      values.meetingPlatform === 'NONE' ? '' : values.meetingPlatform,
    );
    formData.set('meetingUrl', values.meetingUrl);
    formData.set('isActive', String(values.isActive));
    formData.set('sortOrder', String(values.sortOrder || 0));

    const result = await action(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this prayer line.');
      return;
    }

    router.push(routes.adminPrayerLines);
    router.refresh();
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminPrayerLines}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Prayer lines
        </Link>

        <form ref={formRef} onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? 'Edit prayer line' : 'Add prayer line'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {description ??
                  'Create a new dial-in listing for the Live Prayers page.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminPrayerLines}>Cancel</Link>
              </Button>
              <Button type="submit" variant="admin" size="sm" disabled={pending}>
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Add prayer line'}
              </Button>
            </div>
          </section>

          {Object.keys(errors).length > 0 && (
            <section
              role="alert"
              className="mt-[19px] flex items-start gap-3 rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px]"
            >
              <span className="inline-flex size-[21px] shrink-0 items-center justify-center rounded-full bg-admin-error-text font-switzer text-[12px] font-semibold text-white">
                !
              </span>
              <div>
                <p className="font-switzer text-[14px] font-semibold leading-[20px] text-admin-error-text">
                  Couldn’t {isEdit ? 'save' : 'add'} this prayer line
                </p>
                <p className="font-switzer text-[13px] leading-[18px] text-admin-error-text">
                  Fix the {Object.keys(errors).length} highlighted fields and
                  try again.
                </p>
              </div>
            </section>
          )}

          {message && Object.keys(errors).length === 0 && (
            <p
              role="alert"
              className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-urgent-bg px-[13px] py-[10px] font-switzer text-[12px] text-admin-red-dark"
            >
              {message}
            </p>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Dial-in &amp; meeting details
                </h2>
                <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Fields marked * are required. Provide a dial-in number, an
                  online meeting link, or both.
                </p>

                <div className="mt-3 flex flex-col gap-3">
                  <FormField label="Prayer line name *" error={errors.name}>
                    <Input
                      id="name"
                      name="name"
                      value={values.name}
                      onChange={(event) => setField('name', event.target.value)}
                      placeholder="e.g. Evening Rosary"
                      aria-invalid={Boolean(errors.name)}
                      className={`${fieldClass} ${
                        errors.name
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </FormField>

                  <FormField label="Frequency *" error={errors.frequency || errors.scheduleNote}>
                    <Input
                      id="scheduleNote"
                      name="scheduleNote"
                      value={values.scheduleNote}
                      onChange={(event) =>
                        setField('scheduleNote', event.target.value)
                      }
                      placeholder="e.g. Daily at 8:00 PM"
                      aria-invalid={Boolean(errors.frequency || errors.scheduleNote)}
                      className={`${fieldClass} ${
                        errors.frequency || errors.scheduleNote
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </FormField>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <FormField label="Dial-in number" error={errors.dialNumber}>
                      <Input
                        id="dialNumber"
                        name="dialNumber"
                        value={values.dialNumber}
                        onChange={(event) =>
                          setField('dialNumber', event.target.value)
                        }
                        placeholder="+234 …"
                        aria-invalid={Boolean(errors.dialNumber)}
                        className={`${fieldClass} ${
                          errors.dialNumber
                            ? 'border-admin-error-field bg-admin-error-bg'
                            : ''
                        }`}
                      />
                    </FormField>
                    <FormField label="Access code" error={errors.accessCode}>
                      <Input
                        id="accessCode"
                        name="accessCode"
                        value={values.accessCode}
                        onChange={(event) =>
                          setField('accessCode', event.target.value)
                        }
                        placeholder="e.g. 4210"
                        className={fieldClass}
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="Online meeting service"
                    error={errors.meetingPlatform}
                  >
                    <Select
                      value={values.meetingPlatform}
                      onValueChange={(value) =>
                        setField('meetingPlatform', value)
                      }
                    >
                      <SelectTrigger
                        id="meetingPlatform"
                        aria-invalid={Boolean(errors.meetingPlatform)}
                        className={`h-[39px] w-full rounded-[6px] border-admin-border bg-white px-[10px] font-switzer text-[13px] text-admin-muted ${
                          errors.meetingPlatform
                            ? 'border-admin-error-field bg-admin-error-bg'
                            : ''
                        }`}
                      >
                        <SelectValue placeholder="None (phone only)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">None (phone only)</SelectItem>
                        {MEETING_PLATFORMS.map((platform) => (
                          <SelectItem
                            key={platform.value}
                            value={platform.value}
                          >
                            <span className="inline-flex items-center gap-2">
                              <MeetingPlatformIcon
                                platform={platform.value}
                                className="size-4 text-admin-muted"
                              />
                              {platform.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Meeting link" error={errors.meetingUrl}>
                    <Input
                      id="meetingUrl"
                      name="meetingUrl"
                      type="url"
                      value={values.meetingUrl}
                      onChange={(event) => {
                        const nextUrl = event.target.value;
                        setField('meetingUrl', nextUrl);
                        if (values.meetingPlatform === 'NONE') {
                          const detected = detectMeetingPlatform(nextUrl);
                          if (detected) setField('meetingPlatform', detected);
                        }
                      }}
                      placeholder="https://zoom.us/j/... or https://meet.google.com/..."
                      aria-invalid={Boolean(errors.meetingUrl)}
                      className={`${fieldClass} ${
                        errors.meetingUrl
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </FormField>
                </div>
              </SectionCard>
            </div>

            <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Availability
                </h2>
                <label
                  htmlFor="isActive"
                  className="mt-3 block font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
                >
                  Show on Live Prayers
                </label>
                <Select
                  value={String(values.isActive)}
                  onValueChange={(value) =>
                    setField('isActive', value === 'true')
                  }
                >
                  <SelectTrigger
                    id="isActive"
                    className="mt-1.5 h-[39px] w-full rounded-[6px] border-admin-border bg-white px-[10px] font-switzer text-[13px] text-admin-muted"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABILITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  {availabilityNote ??
                    'The new line is off by default. Switch it on when it is ready to appear on Live Prayers.'}
                </p>
              </SectionCard>

              {!isEdit && (
                <SectionCard className="bg-admin-panel p-[13px_14px]">
                  <p className="font-switzer text-[10px] font-semibold tracking-[0.9px] leading-[14px] text-admin-muted">
                    PROTOTYPE DEMO
                  </p>
                  <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                    {demoState === 'invalid'
                      ? 'Correct the fields, then submit to save the prayer line.'
                      : demoState === 'corrected'
                        ? 'Submit to continue to the real success flow.'
                        : 'Load sample values to continue the validation walkthrough.'}
                  </p>
                  <Button
                    type="button"
                    variant="admin-outline"
                    size="sm"
                    onClick={
                      demoState === 'invalid'
                        ? correctSample
                        : demoState === 'corrected'
                          ? resetDemo
                          : loadInvalidSample
                    }
                    className="mt-2 w-full"
                  >
                    {demoState === 'invalid'
                      ? 'Use valid values'
                      : demoState === 'corrected'
                        ? 'Reset demo'
                        : 'Load invalid sample'}
                  </Button>
                </SectionCard>
              )}
            </aside>
          </section>
        </form>
      </div>
    </main>
  );
}
