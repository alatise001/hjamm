'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { createTeamMember } from '@/lib/adminTeamActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SectionCard from '@/components/admin/sectionCard';

export default function AddTeamForm() {
  const formRef = useRef(null);
  const nameRef = useRef(null);
  const roleRef = useRef(null);
  const orderRef = useRef(null);
  const photoRef = useRef(null);
  const statusRef = useRef('DRAFT');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [photoName, setPhotoName] = useState(null);

  function inputClassName(invalid) {
    return `h-[36px] rounded-[6px] border-[1px] px-[10px] py-[9px] text-[13px] leading-[18px] text-[#2C2C2C] placeholder:font-switzer ${
      invalid
        ? 'border-[#A73B36] bg-[#FCF1EE]'
        : 'border-admin-border bg-white'
    }`;
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0] ?? null;
    setPhotoName(file ? file.name : null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set('status', statusRef.current);

    const result = await createTeamMember(null, formData);

    if (result.ok) {
      setErrors({});
      setMessage({ type: 'success', text: 'Profile saved successfully.' });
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
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex flex-col gap-[19px]"
        >
          <Link
            href={routes.adminTeam}
            className="flex w-fit items-center gap-[7px]"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-[14px] text-admin-red"
            />
            <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
              Team and testimonials
            </span>
          </Link>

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

          <section className="flex items-center justify-between gap-9">
            <div className="flex flex-col gap-3">
              <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
                Add leadership profile
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                Create a leadership profile for the About Us page.
              </p>
            </div>
            <div className="flex items-center gap-8">
              <Button variant="admin-outline" size="sm" asChild>
                <Link href={routes.adminTeam}>Cancel</Link>
              </Button>
              <Button
                type="button"
                variant="admin-outline"
                size="sm"
                onClick={() => {
                  statusRef.current = 'DRAFT';
                  formRef.current.requestSubmit();
                }}
              >
                Save draft
              </Button>
              <Button
                type="button"
                variant="admin"
                size="sm"
                onClick={() => {
                  statusRef.current = 'PUBLISHED';
                  formRef.current.requestSubmit();
                }}
              >
                Publish profile
              </Button>
            </div>
          </section>

          <section className="flex gap-[15px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[19px]">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-3">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Profile details
                  </h2>
                  <p className="font-switzer text-[13px] leading-[18px] text-admin-muted">
                    Fields marked * are required.
                  </p>

                  <div className="flex flex-col gap-5">
                    <label
                      htmlFor="name"
                      className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                    >
                      Full name *
                    </label>
                    <Input
                      id="name"
                      name="name"
                      ref={nameRef}
                      placeholder="Sample ministry coordinator"
                      className={`${inputClassName(
                        !!errors.name,
                      )} placeholder:text-[#2C2C2C]`}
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
                      className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                    >
                      Role *
                    </label>
                    <Input
                      id="title"
                      name="title"
                      ref={roleRef}
                      placeholder="Volunteer coordinator"
                      className={`${inputClassName(
                        !!errors.title,
                      )} placeholder:text-[#2C2C2C]`}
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
                      className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                    >
                      Display order
                    </label>
                    <Input
                      id="displayOrder"
                      name="displayOrder"
                      ref={orderRef}
                      type="number"
                      min="0"
                      placeholder="Next available position"
                      className={`${inputClassName(
                        false,
                      )} placeholder:text-[#4B5563]`}
                    />
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="flex w-[292px] shrink-0 flex-col gap-13">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-3">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Publication
                  </h2>
                  <span className="inline-flex w-fit items-center rounded-full bg-[#F7EFDB] px-[9px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#765318] tracking-[0.1em]">
                    Draft
                  </span>
                  <p className="font-switzer text-[13px] leading-[18px] text-admin-muted">
                    A draft profile is private until published to About Us.
                  </p>
                </div>
              </SectionCard>

              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-3">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Profile photo
                  </h2>
                  <div className="flex flex-col items-center gap-[7px] rounded-[7px] border border-admin-border bg-[#F5F1ED] px-[12px] py-[12px]">
                    <p className="font-switzer text-[11px] leading-[15px] text-[#4B5563]">
                      {photoName ?? 'JPG, PNG or WebP'}
                    </p>
                    <input
                      ref={photoRef}
                      id="photo"
                      name="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    <button
                      type="button"
                      onClick={() => photoRef.current?.click()}
                      className="flex items-center gap-[9px] rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                    >
                      Choose profile photo
                    </button>
                  </div>
                </div>
              </SectionCard>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}