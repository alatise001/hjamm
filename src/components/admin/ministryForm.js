'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

import { routes } from '@/routes';
import {
  createMinistry,
  deleteMinistry,
  updateMinistry,
} from '@/lib/adminMinistriesActions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCard from '@/components/admin/sectionCard';
import ContentImageUpload from '@/components/admin/contentImageUpload';
import MinistryImageField from '@/components/admin/ministryImageField';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted shadow-none';
const labelClass =
  'font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink';
const errorClass =
  'font-switzer text-[12px] font-semibold leading-[17px] text-admin-error-text';

// Shared add/edit ministry form; takes an optional ministry and action-bound mode.
export default function MinistryForm({ ministry }) {
  const router = useRouter();
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [meetingLinks, setMeetingLinks] = useState(() =>
    ministry?.meetingLinks?.length ? ministry.meetingLinks : [''],
  );
  const isEdit = Boolean(ministry);

  function updateMeetingLink(index, value) {
    setMeetingLinks((prev) =>
      prev.map((item, i) => (i === index ? value : item)),
    );
  }

  function addMeetingLink() {
    setMeetingLinks((prev) => [...prev, '']);
  }

  function removeMeetingLink(index) {
    setMeetingLinks((prev) =>
      prev.length === 1 ? [''] : prev.filter((_, i) => i !== index),
    );
  }

  function useSampleValues() {
    const form = formRef.current;
    if (!form) return;
    form.elements.name.value = 'Youth Apostolate';
    form.elements.coordinatorName.value = 'John Doe';
    form.elements.displayOrder.value = '1';
    form.elements.description.value =
      'We gather youth for spiritual growth and community service.';
    form.elements.meetingSchedule.value = 'Saturdays at 4:00 PM';
    setMeetingLinks(['https://us06web.zoom.us/j/123456789']);
    form.elements.contactPhone.value = '+234 800 000 0000';
    form.elements.contactEmail.value = 'youth@hjamm.org';
    setErrors({});
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setMessage('');
    const formData = new FormData(event.currentTarget);
    if (ministry) formData.set('ministryId', ministry.id);
    formData.set(
      'status',
      event.nativeEvent.submitter?.value ||
        (ministry?.isVisible ? 'PUBLISHED' : 'DRAFT'),
    );

    const result = isEdit
      ? await updateMinistry(null, formData)
      : await createMinistry(null, formData);
    setPending(false);

    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save the ministry.');
      return;
    }

    setErrors({});
    router.push(routes.adminMinistries);
    router.refresh();
  }

  async function handleDelete() {
    if (!ministry) return;
    setPending(true);
    const result = await deleteMinistry(ministry.id);
    setPending(false);
    if (result.ok) {
      router.push(`${routes.adminMinistries}?deleted=1`);
      router.refresh();
      return;
    }
    setMessage(result.message || 'Unable to move this ministry to deleted.');
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminMinistries}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Ministries
        </Link>

        <form ref={formRef} onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? 'Edit ministry' : 'Add ministry'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {isEdit
                  ? 'Update the profile, contact information, and display order.'
                  : 'Create a ministry profile for the Home and Ministries pages.'}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminMinistries}>Cancel</Link>
              </Button>
              {!isEdit && Object.keys(errors).length > 0 && (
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
                value={isEdit ? (ministry.isVisible ? 'PUBLISHED' : 'DRAFT') : 'PUBLISHED'}
                variant="admin"
                size="sm"
                disabled={pending}
              >
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Publish ministry'}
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
                  {isEdit
                    ? 'Couldn’t save this ministry'
                    : 'Couldn’t publish this ministry'}
                </p>
                <p className="font-switzer text-[13px] leading-[18px] text-admin-error-text">
                  Fix the {Object.keys(errors).length} highlighted{' '}
                  {Object.keys(errors).length === 1 ? 'field' : 'fields'} and try
                  again.
                </p>
              </div>
            </section>
          )}

          {message && Object.keys(errors).length === 0 && (
            <section
              role="alert"
              className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-urgent-bg px-[13px] py-[10px] text-admin-red-dark"
            >
              <span className="font-switzer text-[12px] leading-[17px]">
                {message}
              </span>
            </section>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Ministry information
                </h2>
                <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Fields marked * are required.
                </p>

                <div className="mt-3 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass} htmlFor="name">
                      Ministry name *
                    </label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={ministry?.name ?? ''}
                      placeholder="e.g. Youth Apostolate"
                      aria-invalid={Boolean(errors.name)}
                      className={`${fieldClass} ${
                        errors.name
                          ? 'border-admin-error-field bg-admin-error-bg text-admin-muted'
                          : ''
                      }`}
                    />
                    {errors.name && <p className={errorClass}>{errors.name}</p>}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass} htmlFor="coordinatorName">
                        Coordinator
                      </label>
                      <Input
                        id="coordinatorName"
                        name="coordinatorName"
                        defaultValue={ministry?.coordinatorName ?? ''}
                        placeholder="Name of ministry coordinator"
                        className={fieldClass}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass} htmlFor="displayOrder">
                        Display order
                      </label>
                      <Input
                        id="displayOrder"
                        name="displayOrder"
                        type="number"
                        min="0"
                        defaultValue={ministry?.sortOrder ?? ''}
                        placeholder="Next available position"
                        className={fieldClass}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass} htmlFor="description">
                      Description *
                    </label>
                    <Textarea
                      id="description"
                      name="description"
                      defaultValue={ministry?.description ?? ''}
                      placeholder="Describe the ministry and who it serves."
                      aria-invalid={Boolean(errors.description)}
                      className={`min-h-[92px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted shadow-none ${
                        errors.description
                          ? 'border-admin-error-field bg-admin-error-bg'
                          : ''
                      }`}
                    />
                    {errors.description && (
                      <p className={errorClass}>{errors.description}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass} htmlFor="meetingSchedule">
                      Meeting schedule
                    </label>
                    <Input
                      id="meetingSchedule"
                      name="meetingSchedule"
                      defaultValue={ministry?.meetingSchedule ?? ''}
                      placeholder="e.g. Saturdays at 4:00 PM"
                      className={fieldClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className={labelClass}>Meeting links</span>
                    <div className="flex flex-col gap-2">
                      {meetingLinks.map((link, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Input
                            name="meetingLinks"
                            type="url"
                            value={link}
                            onChange={(event) =>
                              updateMeetingLink(index, event.target.value)
                            }
                            placeholder="https://us06web.zoom.us/j/..."
                            aria-label={`Meeting link ${index + 1}`}
                            aria-invalid={Boolean(errors.meetingLinks)}
                            className={`${fieldClass} ${
                              errors.meetingLinks
                                ? 'border-admin-error-field bg-admin-error-bg'
                                : ''
                            }`}
                          />
                          {(meetingLinks.length > 1 || link !== '') && (
                            <Button
                              type="button"
                              variant="admin-outline"
                              size="sm"
                              aria-label={`Remove meeting link ${index + 1}`}
                              onClick={() => removeMeetingLink(index)}
                              className="h-[39px] shrink-0 px-2.5 text-admin-muted hover:text-admin-red"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="admin-outline"
                      size="sm"
                      onClick={addMeetingLink}
                      className="mt-1 w-fit gap-1.5"
                    >
                      <Plus aria-hidden="true" className="size-3.5" />
                      Add meeting link
                    </Button>
                    {errors.meetingLinks && (
                      <p className={errorClass}>{errors.meetingLinks}</p>
                    )}
                  </div>
                </div>
              </SectionCard>

              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Contact details
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass} htmlFor="contactPhone">
                      Contact phone
                    </label>
                    <Input
                      id="contactPhone"
                      name="contactPhone"
                      type="tel"
                      defaultValue={ministry?.contactPhone ?? ''}
                      placeholder="+234 800 000 0000"
                      className={fieldClass}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass} htmlFor="contactEmail">
                      Contact email
                    </label>
                    <Input
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      defaultValue={ministry?.contactEmail ?? ''}
                      placeholder="ministry@example.org"
                      aria-invalid={Boolean(errors.contactEmail)}
                      className={fieldClass}
                    />
                    {errors.contactEmail && (
                      <p className={errorClass}>{errors.contactEmail}</p>
                    )}
                  </div>
                </div>
              </SectionCard>
            </div>

            <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  {isEdit ? 'Visibility' : 'Publication'}
                </h2>
                <Badge
                  variant="outline"
                  className={`mt-3 border-transparent rounded-full px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                    ministry?.isVisible
                      ? 'bg-admin-success-bg text-admin-success-text'
                      : 'bg-admin-draft-bg text-admin-draft-text'
                  }`}
                >
                  {ministry?.isVisible ? 'Published' : 'Draft'}
                </Badge>
                <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  {isEdit
                    ? 'Hide a ministry to remove it from Home and Ministries without deleting the profile.'
                    : 'Save a draft or publish the ministry to both public pages.'}
                </p>
                {isEdit && (
                  <div className="mt-3 flex flex-col gap-2">
                    <button
                      type="submit"
                      name="status"
                      value={ministry.isVisible ? 'DRAFT' : 'PUBLISHED'}
                      className="w-fit font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                    >
                      {ministry.isVisible ? 'Hide ministry' : 'Publish ministry'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={pending}
                      className="w-fit font-switzer text-[13px] font-semibold leading-[18px] text-red-700"
                    >
                      Move to recently deleted
                    </button>
                  </div>
                )}
              </SectionCard>

              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Ministry leader photo
                </h2>
                <p className="mt-1 mb-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Shown in the coordinator section on the ministry detail page.
                </p>
                <ContentImageUpload
                  kind="ministry-leaders"
                  initialUrl={ministry?.coordinatorImageUrl || ''}
                  name="coordinatorImagePublicId"
                  removeName="removeCoordinatorImage"
                  label={
                    ministry?.coordinatorImageUrl
                      ? 'Replace leader photo'
                      : 'Upload leader photo'
                  }
                  previewClassName="size-[112px] rounded-full"
                  allowRemove
                />
              </SectionCard>

              {isEdit && (
                <SectionCard className="p-[15px_17px]">
                  <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                    Banner image
                  </h2>
                  <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Choose the image shown on the Home and Ministries pages.
                  </p>
                  <MinistryImageField ministry={ministry} />
                </SectionCard>
              )}

              {!isEdit && (
                <SectionCard className="bg-admin-panel p-[13px_14px]">
                  <p className="font-switzer text-[10px] font-semibold tracking-[0.09em] leading-[14px] text-admin-muted">
                    PROTOTYPE DEMO
                  </p>
                  <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Load sample values to continue the walkthrough.
                  </p>
                  <Button
                    type="button"
                    variant="admin-outline"
                    size="sm"
                    onClick={useSampleValues}
                    className="mt-2 w-full"
                  >
                    Use sample values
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
