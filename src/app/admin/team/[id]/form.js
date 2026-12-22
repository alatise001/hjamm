'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { updateTeamMember } from '@/lib/adminTeamActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SectionCard from '@/components/admin/sectionCard';

export default function EditTeamForm({ profile }) {
  const formRef = useRef(null);
  const photoRef = useRef(null);
  const status = profile.isVisible ? 'PUBLISHED' : 'DRAFT';
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  function inputClassName(invalid) {
    return `h-[36px] rounded-[6px] border-[1px] px-[10px] py-[9px] text-[13px] leading-[18px] text-[#2C2C2C] ${
      invalid
        ? 'border-[#A73B36] bg-[#FCF1EE]'
        : 'border-admin-border bg-white'
    }`;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set('status', status);

    const result = await updateTeamMember(null, {
      profileId: profile.id,
      formData,
    });

    if (result.ok) {
      setErrors({});
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
      setTimeout(() => {
        window.location.href = routes.adminTeam;
      }, 1000);
    } else {
      setErrors(result.fieldErrors || {});
      setMessage({
        type: 'error',
        text: result.message || 'Save failed.',
      });
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-[19px]">
      <section className="flex items-center justify-between gap-9">
        <div className="flex flex-col gap-3">
          <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
            Edit leadership profile
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Update the information and order for {profile.name}.
          </p>
        </div>
        <div className="flex items-center gap-8">
          <Button variant="admin-outline" size="sm" asChild>
            <Link href={routes.adminTeam}>Cancel</Link>
          </Button>
          <Button type="submit" variant="admin" size="sm">
            Save changes
          </Button>
        </div>
      </section>

      {Object.keys(errors).length > 0 && (
        <section className="flex items-center gap-11 rounded-[7px] border border-[#EAC1BA] bg-[#FCF1EE] px-[13px] py-[11px]">
          <section className="flex items-center gap-2 rounded-full bg-[#8F2825] px-2 py-[7px]">
            <span className="font-switzer text-[11px] font-semibold leading-[17px] text-white">
              !
            </span>
          </section>
          <div className="flex flex-col gap-2">
            <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
              Couldn&apos;t save this profile
            </p>
            <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
              Fix the {Object.keys(errors).length} highlighted fields and try
              again.
            </p>
          </div>
        </section>
      )}

      {message && message.type === 'error' && !Object.keys(errors).length && (
        <section className="flex items-center gap-7 rounded-[7px] bg-[#F9E6E3] px-[13px] py-[10px] text-[#722F2F]">
          <span className="font-switzer text-[12px] leading-[17px]">
            {message.text}
          </span>
        </section>
      )}

      <section className="flex gap-[15px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[19px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Profile details
              </h2>
              <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
                Fields marked * are required.
              </p>

              <div className="flex flex-col gap-5">
                <label
                  htmlFor="name"
                  className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
                >
                  Full name *
                </label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={profile.name}
                  className={inputClassName(!!errors.name)}
                />
                {errors.name && (
                  <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-5">
                <label
                  htmlFor="title"
                  className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
                >
                  Role *
                </label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={profile.title}
                  className={inputClassName(!!errors.title)}
                />
                {errors.title && (
                  <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-5">
                <label
                  htmlFor="displayOrder"
                  className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink"
                >
                  Display order
                </label>
                <Input
                  id="displayOrder"
                  name="displayOrder"
                  type="number"
                  min="0"
                  defaultValue={profile.sortOrder ?? ''}
                  className={inputClassName(false)}
                />
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="flex w-[292px] shrink-0 flex-col gap-13">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Visibility
              </h2>
              <span className="inline-flex w-fit items-center rounded-full px-9 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#225943] tracking-[0.1em] bg-[#E5F1E9]">
                Published
              </span>
              <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
                A hidden profile no longer appears on About Us.
              </p>
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Profile photo
              </h2>
              {profile.photoUrl ? (
                <Image
                  src={profile.photoUrl}
                  alt=""
                  width={112}
                  height={112}
                  unoptimized
                  className="h-[112px] w-[112px] rounded-[6px] object-cover"
                />
              ) : null}
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                Replace photo
              </button>
              <input
                ref={photoRef}
                id="photo"
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
              />
            </div>
          </SectionCard>
        </div>
      </section>
    </form>
  );
}
