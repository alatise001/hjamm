'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { createEvent, updateEvent } from '@/lib/adminEventActions';
import EventActions from '@/components/admin/EventActions';
import { EVENT_CATEGORIES } from '@/lib/eventConstants';
import { toEventDateTimeInput } from '@/lib/date';

const eventSchema = z.object({
  title: z.string().min(1, 'Event title is required.').max(200),
  category: z.string().min(1, 'Event category is required.'),
  summary: z.string().max(500).optional().nullable(),
  description: z.string().min(1, 'Description is required.'),
  startDate: z.string().min(1, 'Start date is required.'),
  endDate: z.string().optional().nullable(),
  venue: z.string().max(200).optional().nullable(),
  fee: z.string().optional().nullable(),
  capacity: z.string().optional().nullable(),
  registrationUrl: z.string().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
});

const fieldClass =
  'h-[39px] rounded-[6px] border-[#E8E3DD] px-[10px] py-[9px] text-[13px] text-[#2C2C2C] shadow-none placeholder:text-[#4B5563]';

export default function EventForm({
  event,
  readOnly = false,
  pageHeading,
  canArchive = false,
}) {
  const router = useRouter();
  const isEdit = Boolean(event);
  const [serverError, setServerError] = useState('');

  const form = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title ?? '',
      category: event?.category ?? '',
      summary: event?.summary ?? '',
      description: event?.description ?? '',
      startDate: event?.startDate ? toEventDateTimeInput(event.startDate) : '',
      endDate: event?.endDate ? toEventDateTimeInput(event.endDate) : '',
      venue: event?.venue ?? '',
      fee: event?.fee != null ? String(event.fee) : '',
      capacity: event?.capacity != null ? String(event.capacity) : '',
      registrationUrl: event?.registrationUrl ?? '',
      status: event?.status ?? 'DRAFT',
    },
  });

  async function onSubmit(values) {
    setServerError('');

    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('category', values.category);
    if (values.summary) formData.append('summary', values.summary);
    formData.append('description', values.description);
    formData.append('startDate', values.startDate);
    if (values.endDate) formData.append('endDate', values.endDate);
    if (values.venue) formData.append('venue', values.venue);
    if (values.fee) formData.append('fee', values.fee);
    if (values.capacity) formData.append('capacity', values.capacity);
    if (values.registrationUrl)
      formData.append('registrationUrl', values.registrationUrl);
    formData.append('status', values.status);
    if (isEdit) formData.append('eventId', event.id);

    const action = isEdit ? updateEvent : createEvent;
    const result = await action(null, formData);

    if (result.ok) {
      if (isEdit) {
        router.push(`/admin/events/${event.id}`);
      } else if (result.eventId && values.status === 'PUBLISHED') {
        router.push(`/admin/events/${result.eventId}/saved`);
      } else if (result.eventId) {
        router.push(`/admin/events/${result.eventId}`);
      }
    } else {
      setServerError(result.message || 'Invalid input.');
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field, { message });
        }
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mt-[19px]">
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
              variant="admin-outline"
              size="sm"
            >
              <Link href="/admin/events">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              variant="admin"
              size="sm"
            >
              {form.formState.isSubmitting ? 'Saving…' : 'Save changes'}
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
              <Field>
                <FieldLabel htmlFor="title">
                  Event title <span className="text-[#2C2C2C]">*</span>
                </FieldLabel>
                <FieldDescription>
                  {serverError && <FieldError>{serverError}</FieldError>}
                </FieldDescription>
                <Controller
                  name="title"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Input
                      id="title"
                      {...field}
                      required
                      disabled={readOnly}
                      placeholder="Enter an event title"
                      aria-invalid={Boolean(fieldState.invalid)}
                      className={fieldClass}
                    />
                  )}
                />
                {form.formState.errors.title && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.title.message}
                  </p>
                )}
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="category">
                    Category <span className="text-[#2C2C2C]">*</span>
                  </FieldLabel>
                  <Controller
                    name="category"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Select
                        {...field}
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                        id="category"
                        disabled={readOnly}
                      >
                        <SelectTrigger
                          id="category"
                          aria-invalid={Boolean(fieldState.invalid)}
                          className="h-[39px] w-full rounded-[6px] border border-[#E8E3DD] bg-white px-[10px] py-[9px] font-switzer text-[13px] text-[#2C2C2C] shadow-none data-[size=default]:h-[39px] data-placeholder:text-[#4B5563] disabled:bg-input/50"
                        >
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {EVENT_CATEGORIES.map((cat) => (
                            <SelectItem
                              key={cat.value}
                              id={cat.value}
                              value={cat.value}
                              className="text-[#2C2C2C]"
                            >
                              {cat.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {form.formState.errors.category && (
                    <p
                      role="alert"
                      className="font-switzer text-[12px] text-red-700"
                    >
                      {form.formState.errors.category.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="venue">
                    Venue <span className="text-[#2C2C2C]">*</span>
                  </FieldLabel>
                  <Controller
                    name="venue"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Input
                        id="venue"
                        {...field}
                        required
                        disabled={readOnly}
                        placeholder="Main Chapel"
                        aria-invalid={Boolean(fieldState.invalid)}
                        className={fieldClass}
                      />
                    )}
                  />
                  {form.formState.errors.venue && (
                    <p
                      role="alert"
                      className="font-switzer text-[12px] text-red-700"
                    >
                      {form.formState.errors.venue.message}
                    </p>
                  )}
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="startDate">
                    Start date and time{' '}
                    <span className="text-[#2C2C2C]">*</span>
                  </FieldLabel>
                  <Controller
                    name="startDate"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Input
                        id="startDate"
                        {...field}
                        type="datetime-local"
                        disabled={readOnly}
                        required
                        aria-invalid={Boolean(fieldState.invalid)}
                        className={fieldClass}
                      />
                    )}
                  />
                  {form.formState.errors.startDate && (
                    <p
                      role="alert"
                      className="font-switzer text-[12px] text-red-700"
                    >
                      {form.formState.errors.startDate.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="endDate">
                    {readOnly ? 'Ended' : 'End date and time'}
                  </FieldLabel>
                  <Controller
                    name="endDate"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Input
                        id="endDate"
                        {...field}
                        type="datetime-local"
                        disabled={readOnly}
                        aria-invalid={Boolean(fieldState.invalid)}
                        className={fieldClass}
                      />
                    )}
                  />
                  {form.formState.errors.endDate && (
                    <p
                      role="alert"
                      className="font-switzer text-[12px] text-red-700"
                    >
                      {form.formState.errors.endDate.message}
                    </p>
                  )}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="summary">Summary</FieldLabel>
                <Controller
                  name="summary"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Textarea
                      id="summary"
                      {...field}
                      rows={2}
                      maxLength={500}
                      disabled={readOnly}
                      placeholder="A short summary shown in event cards."
                      aria-invalid={Boolean(fieldState.invalid)}
                      className="min-h-[54px] rounded-[6px] border-[#E8E3DD] px-[10px] py-[9px] text-[13px] text-[#2C2C2C] shadow-none"
                    />
                  )}
                />
                {form.formState.errors.summary && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.summary.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="description">
                  Description <span className="text-[#2C2C2C]">*</span>
                </FieldLabel>
                <Controller
                  name="description"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Textarea
                      id="description"
                      {...field}
                      required
                      rows={3}
                      disabled={readOnly}
                      placeholder="Describe the event and what attendees can expect."
                      aria-invalid={Boolean(fieldState.invalid)}
                      className="min-h-[65px] rounded-[6px] border-[#E8E3DD] px-[10px] py-[9px] text-[13px] text-[#2C2C2C] shadow-none"
                    />
                  )}
                />
                {form.formState.errors.description && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.description.message}
                  </p>
                )}
              </Field>
            </div>
          </section>

          <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
              Registration
            </h2>
            <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
              Registration collects details only. No payments are processed
              here.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="fee">Event fee (₦)</FieldLabel>
                <Controller
                  name="fee"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Input
                      id="fee"
                      {...field}
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={readOnly}
                      aria-invalid={Boolean(fieldState.invalid)}
                      className={fieldClass}
                    />
                  )}
                />
                {form.formState.errors.fee && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.fee.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="capacity">Capacity</FieldLabel>
                <Controller
                  name="capacity"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Input
                      id="capacity"
                      {...field}
                      type="number"
                      min="1"
                      step="1"
                      disabled={readOnly}
                      placeholder="Optional"
                      aria-invalid={Boolean(fieldState.invalid)}
                      className={fieldClass}
                    />
                  )}
                />
                {form.formState.errors.capacity && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.capacity.message}
                  </p>
                )}
              </Field>
            </div>

            <div className="mt-3">
              <Field>
                <FieldLabel htmlFor="registrationUrl">
                  Registration link
                </FieldLabel>
                <Controller
                  name="registrationUrl"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Input
                      id="registrationUrl"
                      {...field}
                      type="url"
                      disabled={readOnly}
                      placeholder="https://..."
                      aria-invalid={Boolean(fieldState.invalid)}
                      className={fieldClass}
                    />
                  )}
                />
                {form.formState.errors.registrationUrl && (
                  <p
                    role="alert"
                    className="font-switzer text-[12px] text-red-700"
                  >
                    {form.formState.errors.registrationUrl.message}
                  </p>
                )}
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
              <div className="relative mt-3 h-24 overflow-hidden rounded-[6px]">
                <Image
                  src={event.bannerImageUrl}
                  alt={`${event.title} banner`}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="292px"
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
                    {event.bannerImageUrl
                      ? 'Replace image'
                      : 'Choose banner image'}
                  </Link>
                ) : (
                  <Button
                    type="button"
                    variant="admin-outline"
                    size="sm"
                    disabled
                    className="mt-3 w-full"
                  >
                    Choose image after saving
                  </Button>
                )}
                {!event && (
                  <p className="mt-2 font-switzer text-[11px] leading-[16px] text-[#4B5563]">
                    Save the event first, then open it to upload its banner.
                  </p>
                )}
              </>
            )}
          </section>

          {event && !readOnly && (
            <EventActions
              eventId={event.id}
              status={event.status}
              hideIcons={Boolean(pageHeading)}
              canArchive={canArchive}
            />
          )}
        </div>
      </div>

      {serverError && (
        <p
          role="alert"
          className="mt-4 rounded-[7px] border border-red-200 bg-red-50 px-3 py-2 font-switzer text-[12px] text-red-700"
        >
          {serverError}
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
            type="button"
            onClick={() => {
              form.setValue('status', 'DRAFT');
              form.handleSubmit(onSubmit)();
            }}
            disabled={form.formState.isSubmitting}
            variant="admin-outline"
            size="sm"
          >
            {form.formState.isSubmitting
              ? 'Saving…'
              : event
                ? 'Save changes'
                : 'Save draft'}
          </Button>
          <Button
            type="button"
            onClick={() => {
              form.setValue('status', 'PUBLISHED');
              form.handleSubmit(onSubmit)();
            }}
            disabled={form.formState.isSubmitting}
            variant="admin"
            size="sm"
          >
            {form.formState.isSubmitting
              ? event
                ? 'Publishing…'
                : 'Publishing event…'
              : event
                ? 'Publish changes'
                : 'Publish event'}
          </Button>
        </div>
      )}
    </form>
  );
}
