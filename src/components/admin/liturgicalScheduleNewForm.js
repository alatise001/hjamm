'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';

import { createScheduleEntry } from '@/lib/adminLiturgicalSessionsActions';
import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

const fieldErrorStyles =
  'flex items-center gap-7 rounded-[6px] border border-[#A73B36] bg-[#FCF1EE] px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted';

const fieldDefaultStyles =
  'flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted';

const errorTextStyles =
  'font-switzer text-[12px] font-semibold leading-[17px] text-[#8F2825]';

export default function LiturgicalScheduleNewForm() {
  const [state, formAction, isPending] = useActionState(createScheduleEntry, null);
  const [demoLoaded, setDemoLoaded] = useState(false);
  const [demoKey, setDemoKey] = useState(0);
  const [correctedValues, setCorrectedValues] = useState({});
  const router = useRouter();
  const fieldErrors = state ? state.fieldErrors : {};

  const SAMPLE_VALUES = {
    title: 'Saturday Morning Mass',
    description: 'Join the ministry for Saturday morning Mass.',
    youtubeUrl: 'https://example.org/live/mass',
    onDate: '2026-11-25',
    time: '07:00',
    timezone: 'Africa/Lagos',
    daysOfWeek: '',
  };

  const CORRECTED_VALUES = {
    youtubeUrl: 'https://youtube.com/live/abc123',
    onDate: new Date().toISOString().split('T')[0],
  };

  const handleLoadDemo = () => {
    setDemoLoaded(true);
    setDemoKey((k) => k + 1);
  };

  const handleResetDemo = () => {
    setDemoLoaded(false);
    setCorrectedValues({});
    setDemoKey((k) => k + 1);
  };

  const handleUseValidYouTubeLink = () => {
    setCorrectedValues((prev) => ({ ...prev, youtubeUrl: CORRECTED_VALUES.youtubeUrl }));
    setDemoLoaded(true);
    setDemoKey((k) => k + 1);
  };

  const handleChooseFutureDate = () => {
    setCorrectedValues((prev) => ({ ...prev, onDate: CORRECTED_VALUES.onDate }));
    setDemoLoaded(true);
    setDemoKey((k) => k + 1);
  };

  const handleCancel = () => {
    router.push(routes.adminLiturgicalSessions);
  };

  const inputFor = (name) => {
    const error = fieldErrors[name];
    return error ? { className: fieldErrorStyles } : { className: fieldDefaultStyles };
  };

  const dateStillInvalid = !correctedValues.onDate;
  const youtubeStillInvalid = !correctedValues.youtubeUrl;
  const remainingErrorCount = (dateStillInvalid ? 1 : 0) + (youtubeStillInvalid ? 1 : 0);

  const dv = demoLoaded ? { ...SAMPLE_VALUES, ...correctedValues } : {};

  return (
    <form
      action={formAction}
      className="flex flex-col gap-[19px]"
    >
      <input type="hidden" name="isActive" defaultValue="true" />

      <Link
        href={routes.adminLiturgicalSessions}
        onClick={(event) => {
          event.preventDefault();
          handleCancel();
        }}
        className="flex items-center gap-7"
      >
        <span className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-red">
          ←
        </span>
        <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
          Liturgical schedule
        </span>
      </Link>

      {state && !state.ok && (
        <section className="flex items-center gap-11 rounded-[7px] border border-[#EAC1BA] bg-[#FCF1EE] px-[13px] py-[11px]">
          <section className="flex items-center rounded-full bg-[#8F2825] px-[7px] py-[2px]">
            <span className="font-switzer text-[12px] font-semibold leading-[17px] text-white">
              !
            </span>
          </section>
          <section className="flex flex-col gap-3">
            <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
              Couldn&apos;t publish this session
            </p>
            <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
              Fix the {remainingErrorCount} highlighted field{remainingErrorCount > 1 ? 's' : ''} and try again.
            </p>
          </section>
        </section>
      )}

      <section className="flex items-center justify-between gap-9">
        <div className="flex flex-col gap-3">
          <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
            Add session
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Schedule a live session for the Home page.
          </p>
        </div>
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.currentTarget.form.elements.namedItem('isActive').value = 'false';
              event.currentTarget.form.requestSubmit();
            }}
            className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
          >
            Save draft
          </button>
          <Button type="submit" variant="admin" size="sm" disabled={isPending}>
            {isPending ? 'Publishing…' : 'Publish session'}
          </Button>
        </div>
      </section>

      <section className="flex gap-[15px]">
        <section className="flex flex-col gap-[13px] flex-1">
          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <div className="flex flex-col gap-3">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Session details
              </h2>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                Fields marked * are required.
              </p>
            </div>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Title *
              </label>
              <input
                name="title"
                type="text"
                key={demoKey}
                placeholder="e.g. Morning Mass"
                defaultValue={dv.title}
                {...inputFor('title')}
                required
              />
              {fieldErrors.title && (
                <p className={errorTextStyles}>{fieldErrors.title}</p>
              )}
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Description
              </label>
              <textarea
                name="description"
                key={demoKey}
                placeholder="Tell visitors what to expect."
                defaultValue={dv.description}
                className={fieldDefaultStyles}
                rows={3}
              />
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                YouTube link
              </label>
              <input
                name="youtubeUrl"
                type="url"
                key={demoKey}
                placeholder="https://youtube.com/…"
                defaultValue={dv.youtubeUrl}
                className={fieldDefaultStyles}
              />
            </section>
          </section>

          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Schedule and recurrence
            </h2>

            <section className="flex items-center gap-[12px]">
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Starts on *
                </label>
                <input
                  name="onDate"
                  type="date"
                  key={demoKey}
                  defaultValue={dv.onDate}
                  {...inputFor('onDate')}
                  required
                />
                {fieldErrors.onDate && (
                  <p className={errorTextStyles}>{fieldErrors.onDate}</p>
                )}
              </section>
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Time *
                </label>
                <input
                  name="time"
                  type="time"
                  key={demoKey}
                  defaultValue={dv.time}
                  {...inputFor('time')}
                  required
                />
                {fieldErrors.time && (
                  <p className={errorTextStyles}>{fieldErrors.time}</p>
                )}
              </section>
            </section>

            <section className="flex items-center gap-[12px]">
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Timezone *
                </label>
                <select
                  name="timezone"
                  key={demoKey}
                  defaultValue={dv.timezone}
                  className={fieldDefaultStyles}
                >
                  <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                </select>
                {fieldErrors.timezone && (
                  <p className={errorTextStyles}>{fieldErrors.timezone}</p>
                )}
              </section>
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Repeat
                </label>
                <select
                  name="daysOfWeek"
                  key={demoKey}
                  defaultValue={dv.daysOfWeek}
                  className={fieldDefaultStyles}
                >
                  <option value="">Does not repeat</option>
                  <option value="0,1,2,3,4,5,6">Daily</option>
                  <option value="0,2,4,6">Weekly</option>
                  <option value="0">Monthly</option>
                </select>
              </section>
            </section>
          </section>
        </section>

        <section className="flex flex-col gap-[13px] w-[292px]">
          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Publication
            </h2>
            <span className="inline-flex items-center rounded-full bg-admin-draft-bg text-admin-draft-text px-[9px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
              Draft
            </span>
            <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
              Save a draft or publish to the Home page&apos;s Live Events section.
            </p>
          </section>

          <section className="flex flex-col gap-8 rounded-[8px] bg-admin-panel px-[14px] py-[13px]">
            <p className="font-switzer text-[10px] font-semibold tracking-[0.09em] leading-[14px] text-admin-muted">
              PROTOTYPE DEMO
            </p>
            <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
              {!demoLoaded
                ? 'Load sample values to continue the walkthrough.'
                : remainingErrorCount === 0
                ? 'Submit to continue to the existing success screen.'
                : 'Use the sample corrections to see errors clear as each field is fixed.'}
            </p>
            {demoLoaded ? (
              <section className="flex flex-col gap-[8px]">
                {remainingErrorCount > 0 && youtubeStillInvalid && (
                  <button
                    type="button"
                    onClick={handleUseValidYouTubeLink}
                    className="flex items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
                  >
                    Use valid YouTube link
                  </button>
                )}
                {remainingErrorCount > 0 && dateStillInvalid && (
                  <button
                    type="button"
                    onClick={handleChooseFutureDate}
                    className="flex items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
                  >
                    Choose future date
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
                >
                  Reset demo
                </button>
              </section>
            ) : (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="flex items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
              >
                Load invalid sample
              </button>
            )}
          </section>
        </section>
      </section>
    </form>
  );
}
