'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import {
  createScheduleEntry,
  updateScheduleEntry,
} from '@/lib/adminLiturgicalSessionsActions';
import { routes } from '@/routes';
import { SCHEDULE_TIME_ZONE, SCHEDULE_TIME_ZONES } from '@/lib/date';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCard from '@/components/admin/sectionCard';

const DAYS = [
  ['0', 'Sun'],
  ['1', 'Mon'],
  ['2', 'Tue'],
  ['3', 'Wed'],
  ['4', 'Thu'],
  ['5', 'Fri'],
  ['6', 'Sat'],
];
const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-muted shadow-none';

function dateInputValue(value, timeZone) {
  if (!value) return '';
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || SCHEDULE_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date(value))
      .map(({ type, value: partValue }) => [type, partValue]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function futureDateInputValue(timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || SCHEDULE_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date(Date.now() + 86_400_000))
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// Shared recurring/one-time schedule form for add and edit.
export default function ScheduleForm({ entry }) {
  const router = useRouter();
  const isEdit = Boolean(entry);
  const [recurrence, setRecurrence] = useState(
    entry && !entry.onDate ? 'recurring' : 'one-time',
  );
  const [days, setDays] = useState(
    (entry?.daysOfWeek ?? []).map(String),
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [demoState, setDemoState] = useState('initial');
  const [publicationStatus, setPublicationStatus] = useState(
    entry && entry.isActive !== false ? 'PUBLISHED' : 'DRAFT',
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage('');
    const formData = new FormData(event.currentTarget);
    if (entry) formData.set('scheduleEntryId', entry.id);
    formData.set('daysOfWeek', recurrence === 'recurring' ? days.join(',') : '');
    formData.set(
      'onDate',
      recurrence === 'one-time' ? String(formData.get('onDate') || '') : '',
    );
    const submittedStatus = isEdit
      ? publicationStatus
      : event.nativeEvent.submitter?.value;
    formData.set('isActive', String(submittedStatus !== 'DRAFT'));
    const result = isEdit
      ? await updateScheduleEntry(null, formData)
      : await createScheduleEntry(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this session.');
      return;
    }
    router.push(routes.adminLiturgicalSessions);
    router.refresh();
  }

  function toggleDay(day) {
    setDays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day].sort(),
    );
  }

  function loadInvalidSample() {
    const form = document.querySelector('#schedule-form');
    if (!form) return;
    form.elements.title.value = 'Saturday Morning Mass';
    form.elements.description.value =
      'Join the ministry for Saturday morning Mass.';
    form.elements.youtubeUrl.value = 'https://example.org/live/mass';
    setRecurrence('one-time');
    form.elements.onDate.value = '2025-11-25';
    form.elements.time.value = '07:00';
    setErrors({
      onDate: 'Choose a future date for this live session.',
      youtubeUrl: 'Enter a valid YouTube livestream link.',
    });
    setMessage('');
    setDemoState('invalid');
  }

  function useValidYoutubeLink() {
    const form = document.querySelector('#schedule-form');
    if (!form) return;
    form.elements.youtubeUrl.value =
      'https://www.youtube.com/watch?v=EXAMPLE1234';
    setErrors((current) => {
      const next = { ...current };
      delete next.youtubeUrl;
      return next;
    });
    setDemoState('partial');
  }

  function chooseFutureDate() {
    const form = document.querySelector('#schedule-form');
    if (!form) return;
    form.elements.onDate.value = futureDateInputValue(
      form.elements.timezone.value,
    );
    setErrors((current) => {
      const next = { ...current };
      delete next.onDate;
      return next;
    });
    setDemoState('corrected');
  }

  function resetDemo() {
    const form = document.querySelector('#schedule-form');
    form?.reset();
    setRecurrence(entry && !entry.onDate ? 'recurring' : 'one-time');
    setDays((entry?.daysOfWeek ?? []).map(String));
    setPublicationStatus(entry && entry.isActive !== false ? 'PUBLISHED' : 'DRAFT');
    setErrors({});
    setMessage('');
    setDemoState('initial');
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminLiturgicalSessions}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Liturgical schedule
        </Link>

        <form id="schedule-form" onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? 'Edit session' : 'Add session'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                Schedule a live session for the Home page.
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminLiturgicalSessions}>Cancel</Link>
              </Button>
              {!isEdit && (
                <Button
                  type="submit"
                  name="status"
                  value="DRAFT"
                  variant="admin-outline"
                  size="sm"
                  disabled={pending}
                >
                  Save draft
                </Button>
              )}
              <Button
                type="submit"
                name="status"
                value="PUBLISHED"
                variant="admin"
                size="sm"
                disabled={pending}
              >
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Publish session'}
              </Button>
            </div>
          </section>

          {Object.keys(errors).length > 0 && (
            <section
              role="alert"
              className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px]"
            >
              <div className="flex gap-3">
                <span className="inline-flex size-[21px] shrink-0 items-center justify-center rounded-full bg-admin-error-text font-switzer text-[12px] font-semibold text-white">
                  !
                </span>
                <div>
                  <p className="font-switzer text-[14px] font-semibold text-admin-error-text">
                    Couldn’t publish this session
                  </p>
                  <p className="font-switzer text-[13px] text-admin-error-text">
                    {message ||
                      `Fix the ${Object.keys(errors).length} highlighted fields and try again.`}
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Session details
                </h2>
                <p className="mt-1 font-switzer text-[12px] text-admin-muted">
                  Fields marked * are required.
                </p>
                <div className="mt-3 flex flex-col gap-3">
                  <Field label="Title *" error={errors.title}>
                    <Input
                      name="title"
                      defaultValue={entry?.title ?? ''}
                      placeholder="e.g. Morning Mass"
                      aria-invalid={Boolean(errors.title)}
                      className={`${fieldClass} ${
                        errors.title
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </Field>
                  <Field label="Description">
                    <Textarea
                      name="description"
                      defaultValue={entry?.description ?? ''}
                      className="min-h-[82px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] shadow-none"
                    />
                  </Field>
                  <Field label="YouTube link" error={errors.youtubeUrl}>
                    <Input
                      name="youtubeUrl"
                      type="url"
                      defaultValue={entry?.youtubeUrl ?? ''}
                      placeholder="https://youtube.com/…"
                      aria-invalid={Boolean(errors.youtubeUrl)}
                      className={`${fieldClass} ${
                        errors.youtubeUrl
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Schedule and recurrence
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {recurrence === 'one-time' && (
                    <Field label="Date *" error={errors.onDate}>
                      <Input
                        name="onDate"
                        type="date"
                        defaultValue={dateInputValue(
                          entry?.onDate,
                          entry?.timezone,
                        )}
                        aria-invalid={Boolean(errors.onDate)}
                        className={`${fieldClass} ${
                          errors.onDate
                            ? 'border-admin-error-field bg-admin-error-bg'
                            : ''
                        }`}
                      />
                    </Field>
                  )}
                  <Field label="Time *" error={errors.time}>
                    <Input
                      name="time"
                      type="time"
                      defaultValue={entry?.time ?? ''}
                      aria-invalid={Boolean(errors.time)}
                      className={`${fieldClass} ${
                        errors.time
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                  </Field>
                  <Field label="Timezone *" error={errors.timezone}>
                    <select
                      name="timezone"
                      defaultValue={entry?.timezone ?? SCHEDULE_TIME_ZONE}
                      className={`${fieldClass} w-full`}
                    >
                      {SCHEDULE_TIME_ZONES.map((zone) => (
                        <option key={zone.value} value={zone.value}>
                          {zone.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Repeat">
                    <select
                      value={recurrence}
                      onChange={(event) => setRecurrence(event.target.value)}
                      className={`${fieldClass} w-full`}
                    >
                      <option value="one-time">Does not repeat</option>
                      <option value="recurring">Repeats weekly</option>
                    </select>
                  </Field>
                  {recurrence === 'recurring' && (
                    <div className="sm:col-span-2">
                      <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                        Days *
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {DAYS.map(([value, label]) => (
                          <label
                            key={value}
                            className={`cursor-pointer rounded-[6px] border px-3 py-2 font-switzer text-[12px] ${
                              days.includes(value)
                                ? 'border-admin-red bg-admin-panel-active text-admin-red-dark'
                                : 'border-admin-border bg-white text-admin-muted'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={days.includes(value)}
                              onChange={() => toggleDay(value)}
                              className="sr-only"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                      {errors.daysOfWeek && (
                        <p className="mt-1.5 font-switzer text-[12px] font-semibold text-admin-error-text">
                          {errors.daysOfWeek}
                        </p>
                      )}
                    </div>
                  )}
                  <input
                    name="sortOrder"
                    type="hidden"
                    value={entry?.sortOrder ?? 0}
                  />
                </div>
              </SectionCard>
            </div>

            <aside className="w-full shrink-0 lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Publication
                </h2>
                <Badge
                  variant="outline"
                  className={`mt-3 rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
                    publicationStatus === 'PUBLISHED'
                      ? 'bg-admin-success-bg text-admin-success-text'
                      : 'bg-admin-draft-bg text-admin-draft-text'
                  }`}
                >
                  {publicationStatus === 'PUBLISHED' ? 'Published' : 'Draft'}
                </Badge>
                <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Published sessions appear in the Home page Live Events section.
                </p>
                {isEdit && (
                  <label className="mt-3 flex flex-col gap-1.5">
                    <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                      Status
                    </span>
                    <select
                      value={publicationStatus}
                      onChange={(event) =>
                        setPublicationStatus(event.target.value)
                      }
                      className={`${fieldClass} w-full`}
                    >
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                    </select>
                  </label>
                )}
              </SectionCard>

              {!isEdit && (
                <SectionCard className="mt-[13px] bg-admin-panel p-[13px_14px]">
                  <p className="font-switzer text-[10px] font-semibold tracking-[0.9px] leading-[14px] text-admin-muted">
                    PROTOTYPE DEMO
                  </p>
                  <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                    {demoState === 'initial'
                      ? 'Load sample values to continue the walkthrough.'
                      : 'Use the sample corrections to clear the invalid fields.'}
                  </p>
                  {demoState === 'initial' ? (
                    <Button
                      type="button"
                      variant="admin-outline"
                      size="sm"
                      className="mt-2 w-full"
                      onClick={loadInvalidSample}
                    >
                      Load invalid sample
                    </Button>
                  ) : (
                    <div className="mt-2 flex flex-col gap-2">
                      {errors.youtubeUrl && (
                        <Button
                          type="button"
                          variant="admin-outline"
                          size="sm"
                          onClick={useValidYoutubeLink}
                        >
                          Use valid YouTube link
                        </Button>
                      )}
                      {errors.onDate && (
                        <Button
                          type="button"
                          variant="admin-outline"
                          size="sm"
                          onClick={chooseFutureDate}
                        >
                          Choose future date
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="admin-outline"
                        size="sm"
                        onClick={resetDemo}
                      >
                        Reset demo
                      </Button>
                    </div>
                  )}
                </SectionCard>
              )}
            </aside>
          </section>
        </form>
      </div>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-switzer text-[12px] font-semibold text-admin-ink">
        {label}
      </label>
      {children}
      {error && (
        <p className="font-switzer text-[12px] font-semibold text-admin-error-text">
          {error}
        </p>
      )}
    </div>
  );
}
