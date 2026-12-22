'use client';

import { useRef, useState } from 'react';

import { updateMinistry } from '@/lib/adminMinistriesActions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCard from '@/components/admin/sectionCard';

export default function EditMinistryForm({ ministry }) {
  const formRef = useRef(null);
  const [status, setStatus] = useState(
    ministry.isVisible ? 'PUBLISHED' : 'DRAFT'
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.set('status', status);

    const result = await updateMinistry({ ministryId: ministry.id, formData });

    if (result.ok) {
      setErrors({});
      setMessage({ type: 'success', text: 'Ministry updated successfully.' });
      setTimeout(() => {
        window.location.href = '/admin/ministries';
      }, 1000);
    } else {
      setErrors(result.fieldErrors || {});
      setMessage({ type: 'error', text: result.message || 'Save failed.' });
    }
  }

  function handleHide() {
    setStatus('DRAFT');
    formRef.current.requestSubmit();
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <section className="mt-[19px] flex gap-[15px]">
        <div className="flex-1 flex flex-col gap-13 min-w-0">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-3">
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
                  defaultValue={ministry.name}
                  className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
                />
                {errors.name && (
                  <p className="font-switzer text-[11px] leading-[15px] text-[#722F2F]">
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
                    defaultValue={ministry.coordinatorName ?? ''}
                    className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
                  />
                </div>
                <div className="flex flex-col gap-5">
                  <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                    Display order
                  </label>
                  <Input
                    id="displayOrder"
                    name="displayOrder"
                    type="number"
                    defaultValue={ministry.sortOrder ?? ''}
                    className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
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
                  defaultValue={ministry.description}
                  className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px] min-h-[96px]"
                />
                {errors.description && (
                  <p className="font-switzer text-[11px] leading-[15px] text-[#722F2F]">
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
                  defaultValue={ministry.meetingSchedule ?? ''}
                  className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-3">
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
                    type="tel"
                    defaultValue={ministry.contactPhone ?? ''}
                    className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
                  />
                </div>
                <div className="flex flex-col gap-5">
                  <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                    Contact email
                  </label>
                  <Input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    defaultValue={ministry.contactEmail ?? ''}
                    className="rounded-[6px] px-[10px] py-[9px] text-[12px] leading-[17px]"
                  />
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="shrink-0 w-[292px] flex flex-col gap-13">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Visibility
              </h2>
              <span
                className={`inline-flex items-center gap-2 rounded-full bg-[#E5F1E9] px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#225943]`}
              >
                Published
              </span>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                Hide a ministry to remove it from Home and Ministries without
                deleting the profile.
              </p>
              <button
                type="button"
                onClick={handleHide}
                className="flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                Hide ministry
              </button>
            </div>
          </SectionCard>
        </div>
      </section>

      {message && (
        <section
          className={`mt-[19px] flex items-center gap-7 px-[13px] py-[10px] rounded-[7px] ${
            message.type === 'success'
              ? 'bg-[#E5F1E9] text-[#225943]'
              : 'bg-[#F9E6E3] text-[#722F2F]'
          }`}
        >
          <span className="font-switzer text-[12px] leading-[17px]">
            {message.text}
          </span>
        </section>
      )}
    </form>
  );
}
