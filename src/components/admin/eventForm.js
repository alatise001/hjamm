'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ArrowLeft, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { createEvent } from '@/lib/adminEventActions';
import EventActions from '@/components/admin/EventActions';

const initialState = {
  ok: false,
  message: '',
  fieldErrors: {},
  values: {},
};

const fieldClass =
  'h-[39px] rounded-[6px] border-[#E8E3DD] px-[10px] py-[9px] text-[13px] text-[#2C2C2C] shadow-none placeholder:text-[#4B5563]';

function Field({ id, label, required, error, children }) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label
        htmlFor={id}
        className="font-switzer text-[12px] font-semibold text-[#2C2C2C]"
      >
        {label}
        {required ? ' *' : ''}
      </label>
      {children}
      {error && (
        <p role="alert" className="font-switzer text-[12px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function toWatInputValue(value) {
  if (!value) return '';

  const date = new Date(value);
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Lagos',
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export default function EventForm({ event, readOnly = false, pageHeading }) {
  const [rawState, formAction, pending] = useActionState(createEvent, initialState);
  const state = rawState ?? initialState;
  const categoryValue = state.values?.category ?? event?.category ?? '';
  const [category, setCategory] = useState(categoryValue);
  const [bannerName, setBannerName] = useState('');

  return (
    <form
      action={formAction}
      className="mt-[19px]"
    >
      {event && <input type="hidden" name="eventId" value={event.id} />}
      {pageHeading && (
        <div className="mb-[19px] flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-[#2C2C2C]">
              {pageHeading.title}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
              {pageHeading.description}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="outline"
              className="h-[38px] rounded-[7px] border-[#E8E3DD] bg-white px-[13px] text-[13px] font-semibold normal-case text-[#8B3A3A] md:h-[38px]"
            >
              <Link href="/admin/events">Cancel</Link>
            </Button>
            <Button
              type="submit"
              name="status"
              value="PUBLISHED"
              disabled={pending}
              className="h-[38px] rounded-[7px] px-[13px] text-[13px] font-semibold normal-case md:h-[38px]"
            >
              {pending ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-[13px] lg:grid lg:grid-cols-[minmax(0,1fr)_276px] lg:gap-[15px] xl:grid-cols-[minmax(0,713px)_292px]">
        <div className="flex min-w-0 flex-col gap-[13px]">
          <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
              Event details
            </h2>
            <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
              {readOnly
                ? 'Read-only event details.'
                : 'Fields marked * are required.'}
            </p>

            <div className="mt-3 flex flex-col gap-3">
              <Field
                id="title"
                label="Event title"
                required
                error={state.fieldErrors?.title}
              >
                <Input
                  id="title"
                  name="title"
                  required
                  disabled={readOnly}
                  defaultValue={state.values.title ?? event?.title ?? ''}
                  placeholder="Enter an event title"
                  aria-invalid={Boolean(state.fieldErrors?.title)}
                  className={fieldClass}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  id="category"
                  label="Category"
                  required
                  error={state.fieldErrors?.category}
                >
                  <input type="hidden" name="category" value={categoryValue} />
                  <Select
                    value={category}
                    onValueChange={setCategory}
                    disabled={readOnly}
                  >
                    <SelectTrigger
                      id="category"
                      aria-invalid={Boolean(state.fieldErrors?.category)}
                      className="h-[39px] w-full rounded-[6px] border border-[#E8E3DD] bg-white px-[10px] py-[9px] font-switzer text-[13px] text-[#2C2C2C] shadow-none data-[size=default]:h-[39px] data-placeholder:text-[#4B5563] disabled:bg-input/50"
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="WORKSHOP" className="text-[#2C2C2C]">
                        Workshop
                      </SelectItem>
                      <SelectItem value="RETREAT" className="text-[#2C2C2C]">
                        Retreat
                      </SelectItem>
                      <SelectItem value="CONVENTION" className="text-[#2C2C2C]">
                        Convention
                      </SelectItem>
                      <SelectItem value="YOUTH" className="text-[#2C2C2C]">
                        Youth
                      </SelectItem>
                      <SelectItem value="LITURGICAL" className="text-[#2C2C2C]">
                        Liturgy
                      </SelectItem>
                      <SelectItem value="PRAYER" className="text-[#2C2C2C]">
                        Prayer
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field
                  id="venue"
                  label="Venue"
                  required
                  error={state.fieldErrors?.venue}
                >
                  <Input
                    id="venue"
                    name="venue"
                    required
                    disabled={readOnly}
                    defaultValue={state.values.venue ?? event?.venue ?? ''}
                    placeholder="Main Chapel"
                    aria-invalid={Boolean(state.fieldErrors?.venue)}
                    className={fieldClass}
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  id="startDate"
                  label="Start date and time"
                  required
                  error={state.fieldErrors?.startDate}
                >
                  <Input
                    id="startDate"
                    name="startDate"
                    type="datetime-local"
                    disabled={readOnly}
                    defaultValue={toWatInputValue(state.values.startDate ?? event?.startDate)}
                    required
                    aria-invalid={Boolean(state.fieldErrors?.startDate)}
                    className={fieldClass}
                  />
                </Field>

                <Field
                  id="endDate"
                  label={readOnly ? 'Ended' : 'End date and time'}
                  error={state.fieldErrors?.endDate}
                >
                  <Input
                    id="endDate"
                    name="endDate"
                    type="datetime-local"
                    disabled={readOnly}
                    defaultValue={toWatInputValue(state.values.endDate ?? event?.endDate)}
                    aria-invalid={Boolean(state.fieldErrors?.endDate)}
                    className={fieldClass}
                  />
                </Field>
              </div>

              <Field
                id="description"
                label="Description"
                required
                error={state.fieldErrors?.description}
              >
                <Textarea
                  id="description"
                  name="description"
                  required
                  rows={3}
                  disabled={readOnly}
                  defaultValue={state.values.description ?? event?.description ?? ''}
                  placeholder="Describe the event and what attendees can expect."
                  aria-invalid={Boolean(state.fieldErrors?.description)}
                  className="min-h-[65px] rounded-[6px] border-[#E8E3DD] px-[10px] py-[9px] text-[13px] text-[#2C2C2C] shadow-none"
                />
              </Field>
            </div>
          </section>

          <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
              Registration
            </h2>
            <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
              Registration collects details only. No payments are processed here.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field
                id="fee"
                label="Event fee (₦)"
                error={state.fieldErrors?.fee}
              >
                <Input
                  id="fee"
                  name="fee"
                  type="number"
                  min="0"
                  step="0.01"
                  disabled={readOnly}
                  defaultValue={state.values.fee ?? event?.fee ?? 0}
                  aria-invalid={Boolean(state.fieldErrors?.fee)}
                  className={fieldClass}
                />
              </Field>

              <Field
                id="capacity"
                label="Capacity"
                error={state.fieldErrors?.capacity}
              >
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  step="1"
                  disabled={readOnly}
                  defaultValue={state.values.capacity ?? event?.capacity ?? ''}
                  placeholder="Optional"
                  aria-invalid={Boolean(state.fieldErrors?.capacity)}
                  className={fieldClass}
                />
              </Field>
            </div>

            <div className="mt-3">
              <Field
                id="registrationUrl"
                label="Registration link"
                error={state.fieldErrors?.registrationUrl}
              >
                <Input
                  id="registrationUrl"
                  name="registrationUrl"
                  type="url"
                  disabled={readOnly}
                  defaultValue={state.values.registrationUrl ?? event?.registrationUrl ?? ''}
                  placeholder="https://..."
                  aria-invalid={Boolean(state.fieldErrors?.registrationUrl)}
                  className={fieldClass}
                />
              </Field>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-[13px]">
          <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
              Publication
            </h2>
            <span
              className={`mt-3 inline-flex rounded-full px-2 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                event?.status === 'PUBLISHED'
                  ? 'bg-[#E5F1E9] text-[#225943]'
                  : event?.status === 'ARCHIVED'
                    ? 'bg-[#F5F1ED] text-[#4B5563]'
                    : 'bg-[#F7EFDB] text-[#765318]'
              }`}
            >
              {event?.status === 'PUBLISHED'
                ? 'Published'
                : event?.status === 'ARCHIVED'
                  ? 'Archived'
                  : 'Draft'}
            </span>
            <p className="mt-3 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
              {readOnly
                ? 'Past events are archived automatically and removed from Upcoming Soon.'
                : event?.status === 'PUBLISHED'
                  ? 'This event appears on Home, Events, the calendar, and Upcoming Soon.'
                  : 'A draft stays private. Publishing updates the calendar and other public event placements.'}
            </p>
          </section>

          <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
              Banner image
            </h2>
            {event?.bannerImageUrl ? (
              <div className="mt-3 overflow-hidden rounded-[6px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={event.bannerImageUrl}
                  alt={`${event.title} banner`}
                  className="h-[96px] w-full object-cover"
                />
              </div>
            ) : (
              <div className="mt-3 flex min-h-[88px] items-center justify-center rounded-[7px] border border-[#E8E3DD] bg-[#F5F1ED] px-3 py-3">
                <Upload aria-hidden="true" className="size-4 text-[#8B3A3A]" />
              </div>
            )}
            {!readOnly && (
              <>
                {event ? (
                  <Link
                    href={`/admin/events/${event.id}/banner`}
                    className={
                      pageHeading
                        ? 'mt-3 inline-flex cursor-pointer items-center font-switzer text-[13px] font-semibold leading-[18px] text-[#8B3A3A]'
                        : 'mt-3 flex cursor-pointer justify-center rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] py-[10px] text-center font-switzer text-[13px] font-semibold text-[#8B3A3A]'
                    }
                  >
                    {bannerName ||
                      (event.bannerImageUrl
                        ? 'Replace image'
                        : 'Choose banner image')}
                  </Link>
                ) : (
                  <label
                    htmlFor="banner"
                    className="mt-3 flex cursor-pointer justify-center rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] py-[10px] text-center font-switzer text-[13px] font-semibold text-[#8B3A3A]"
                  >
                    {bannerName || 'Choose banner image'}
                  </label>
                )}
                <input
                  id="banner"
                  name="banner"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) =>
                    setBannerName(event.target.files?.[0]?.name ?? '')
                  }
                />
              </>
            )}
          </section>

          {event && !readOnly && (
            <EventActions
              eventId={event.id}
              status={event.status}
              hideIcons={Boolean(pageHeading)}
            />
          )}
        </div>
      </div>

      {state.message && (
        <p
          role="alert"
          className="mt-4 rounded-[7px] border border-red-200 bg-red-50 px-3 py-2 font-switzer text-[12px] text-red-700"
        >
          {state.message}
        </p>
      )}

      {!readOnly && !pageHeading && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href="/admin/events"
            className="inline-flex h-10 items-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] font-switzer text-[13px] font-semibold text-[#8B3A3A]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Cancel
          </Link>
          <div className="flex-1" />
          <Button
            type="submit"
            name="status"
            value="DRAFT"
            variant="outline"
            disabled={pending}
            className="h-10 rounded-[7px] border-[#E8E3DD] bg-white px-[13px] text-[13px] font-semibold normal-case text-[#8B3A3A] md:h-10"
          >
            {pending ? 'Saving…' : event ? 'Save changes' : 'Save draft'}
          </Button>
          <Button
            type="submit"
            name="status"
            value="PUBLISHED"
            disabled={pending}
            className="h-10 rounded-[7px] px-[13px] text-[13px] font-semibold normal-case md:h-10"
          >
            {pending
              ? 'Publishing…'
              : event
                ? 'Publish changes'
                : 'Publish event'}
          </Button>
        </div>
      )}
    </form>
  );
}
