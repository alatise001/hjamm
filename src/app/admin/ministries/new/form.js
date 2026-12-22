'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { createMinistry } from '@/lib/adminMinistriesActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCard from '@/components/admin/sectionCard';

export default function AddMinistryForm() {
  const formRef = useRef(null);
  const nameRef = useRef(null);
  const coordinatorRef = useRef(null);
  const displayOrderRef = useRef(null);
  const descriptionRef = useRef(null);
  const meetingScheduleRef = useRef(null);
  const contactPhoneRef = useRef(null);
  const contactEmailRef = useRef(null);
  const [status, setStatus] = useState('DRAFT');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  function useSampleValues() {
    nameRef.current.value = 'Youth Apostolate';
    coordinatorRef.current.value = 'John Doe';
    displayOrderRef.current.value = '1';
    descriptionRef.current.value =
      'We gather youth for spiritual growth and community service.';
    meetingScheduleRef.current.value = 'Saturdays at 4:00 PM';
    contactPhoneRef.current.value = '+234 800 000 0000';
    contactEmailRef.current.value = 'youth@church.org';
    setErrors({});
    setMessage(null);
  }

  function inputClassName(invalid) {
    return `rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px] ${
      invalid
        ? 'bg-[#FCF1EE] border-[#A73B36]'
        : 'border border-admin-border bg-white'
    }`;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.set('status', status);

    const result = await createMinistry(null, formData);

    if (result.ok) {
      setErrors({});
      setMessage({ type: 'success', text: 'Ministry created successfully.' });
      setTimeout(() => {
        window.location.href = routes.adminMinistries;
      }, 1000);
    } else {
      setErrors(result.fieldErrors || {});
      setMessage({ type: 'error', text: result.message || 'Save failed.' });
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <section className="flex items-center gap-7">
          <ArrowLeft
            className="size-[14px] text-admin-red"
            aria-hidden="true"
          />
          <Link
            href={routes.adminMinistries}
            className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
          >
            Ministries
          </Link>
        </section>

        <form ref={formRef} onSubmit={handleSubmit}>
          <section className="mt-[19px] flex items-center justify-between gap-9">
            <div className="flex flex-col gap-3 flex-1 min-w-0">
              <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
                Add ministry
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                Create a ministry profile for the Home and Ministries pages.
              </p>
            </div>
            <div className="flex items-center gap-8 shrink-0">
              <Button
                variant="admin-outline"
                size="sm"
                className="px-[13px] py-[10px]"
                asChild
              >
                <Link href={routes.adminMinistries}>Cancel</Link>
              </Button>
              <Button
                variant="admin-outline"
                size="sm"
                className="px-[13px] py-[10px]"
                onClick={() => {
                  setStatus('DRAFT');
                  formRef.current.requestSubmit();
                }}
              >
                Save draft
              </Button>
              <Button
                variant="admin"
                size="sm"
                className="px-[13px] py-[10px]"
                onClick={() => {
                  setStatus('PUBLISHED');
                  formRef.current.requestSubmit();
                }}
              >
                Publish ministry
              </Button>
            </div>
          </section>

          {Object.keys(errors).length > 0 && (
            <section className="flex items-center gap-11 rounded-[7px] px-[13px] py-[11px] bg-[#FCF1EE] border border-[#EAC1BA]">
              <section className="flex items-center gap-2 rounded-full px-2 py-[7px] bg-[#8F2825]">
                <span className="font-switzer text-[11px] font-semibold leading-[17px] text-white">
                  !
                </span>
              </section>
              <div className="flex flex-col gap-2">
                <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
                  Couldn’t publish this ministry
                </p>
                <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
                  Fix the {Object.keys(errors).length} highlighted fields and
                  try again.
                </p>
              </div>
            </section>
          )}

          {message &&
            message.type === 'error' &&
            !Object.keys(errors).length && (
              <section className="mt-[19px] flex items-center gap-7 rounded-[7px] px-[13px] py-[10px] bg-[#F9E6E3] text-[#722F2F]">
                <span className="font-switzer text-[12px] leading-[17px]">
                  {message.text}
                </span>
              </section>
            )}

          <section className="mt-[19px] flex gap-[15px]">
            <div className="flex-1 flex flex-col gap-13 min-w-0">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-4">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Ministry information
                  </h2>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Fields marked * are required.
                  </p>

                  <div className="flex flex-col gap-5">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                      Ministry name *
                    </label>
                    <Input
                      id="name"
                      name="name"
                      ref={nameRef}
                      placeholder="e.g. Youth Apostolate"
                      className={inputClassName(!!errors.name)}
                    />
                    {errors.name && (
                      <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-12">
                    <div className="flex flex-col gap-5">
                      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                        Coordinator
                      </label>
                      <Input
                        id="coordinatorName"
                        name="coordinatorName"
                        ref={coordinatorRef}
                        placeholder="Name of ministry coordinator"
                        className={inputClassName(!!errors.coordinatorName)}
                      />
                    </div>
                    <div className="flex flex-col gap-5">
                      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                        Display order
                      </label>
                      <Input
                        id="displayOrder"
                        name="displayOrder"
                        ref={displayOrderRef}
                        type="number"
                        placeholder="Next available position"
                        className={inputClassName(!!errors.displayOrder)}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-5">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                      Description *
                    </label>
                    <Textarea
                      id="description"
                      name="description"
                      ref={descriptionRef}
                      placeholder="Describe the ministry and who it serves."
                      className={`rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px] min-h-[96px] ${!!errors.description ? 'bg-[#FCF1EE] border-[#A73B36]' : 'border border-admin-border bg-white'}`}
                    />
                    {errors.description && (
                      <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                        {errors.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-5">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                      Meeting schedule
                    </label>
                    <Input
                      id="meetingSchedule"
                      name="meetingSchedule"
                      ref={meetingScheduleRef}
                      placeholder="e.g. Saturdays at 4:00 PM"
                      className={inputClassName(!!errors.meetingSchedule)}
                    />
                  </div>
                </div>
              </SectionCard>

              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-4">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Contact details
                  </h2>

                  <div className="grid grid-cols-2 gap-12">
                    <div className="flex flex-col gap-5">
                      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                        Contact phone
                      </label>
                      <Input
                        id="contactPhone"
                        name="contactPhone"
                        ref={contactPhoneRef}
                        type="tel"
                        placeholder="+234 …"
                        className={inputClassName(!!errors.contactPhone)}
                      />
                    </div>
                    <div className="flex flex-col gap-5">
                      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                        Contact email
                      </label>
                      <Input
                        id="contactEmail"
                        name="contactEmail"
                        ref={contactEmailRef}
                        type="email"
                        placeholder="ministry@example.org"
                        className={inputClassName(!!errors.contactEmail)}
                      />
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="shrink-0 w-[292px] flex flex-col gap-13">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-4">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Publication
                  </h2>
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7EFDB] px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#765318]">
                    Draft
                  </span>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Save a draft or publish the ministry to both public pages.
                  </p>
                </div>
              </SectionCard>

              <SectionCard className="p-[13px_14px] bg-[#F5F1ED] border border-admin-border rounded-[8px]">
                <div className="flex flex-col gap-2">
                  <p className="font-switzer text-[10px] font-semibold tracking-[0.09em] leading-[14px] text-admin-muted">
                    PROTOTYPE DEMO
                  </p>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Load sample values to continue the walkthrough.
                  </p>
                  <button
                    type="button"
                    onClick={useSampleValues}
                    className="flex w-full items-center justify-center gap-7 rounded-[6px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red hover:bg-admin-panel"
                  >
                    Use sample values
                  </button>
                </div>
              </SectionCard>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}
