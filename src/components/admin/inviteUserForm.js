'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { inviteUser } from '@/lib/adminAccessActions';
import { routes } from '@/routes';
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

export default function InviteUserForm() {
  const formRef = useRef(null);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const [role, setRole] = useState('EDITOR');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  function inputClassName(invalid) {
    return `h-[36px] rounded-[6px] border-[1px] px-[10px] py-[9px] text-[13px] leading-[18px] text-[#2C2C2C] placeholder:font-switzer ${
      invalid
        ? 'border-[#A73B36] bg-[#FCF1EE]'
        : 'border-admin-border bg-white'
    }`;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set('role', role);

    const result = await inviteUser(null, formData);

    if (result.ok) {
      setErrors({});
      setMessage({ type: 'success', text: 'Invitation sent.' });
      setTimeout(() => {
        window.location.href = routes.adminAccess;
      }, 1000);
    } else {
      setErrors(result.fieldErrors || {});
      setMessage({
        type: 'error',
        text: result.message || 'Invitation failed.',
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
            href={routes.adminAccess}
            className="flex w-fit items-center gap-[7px]"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-[14px] text-admin-red"
            />
            <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
              Access and roles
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
                  Couldn&apos;t send invitation
                </p>
                <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
                  Fix the {Object.keys(errors).length} highlighted fields and try
                  again.
                </p>
              </div>
            </section>
          )}

          <section className="flex items-center justify-between gap-9">
            <div className="flex flex-col gap-3">
              <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
                Invite dashboard user
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                Send an invitation to an authorised ministry staff member.
              </p>
            </div>
            <div className="flex items-center gap-8">
              <Button variant="admin-outline" size="sm" asChild>
                <Link href={routes.adminAccess}>Cancel</Link>
              </Button>
              <Button
                type="submit"
                variant="admin"
                size="sm"
              >
                Send invitation
              </Button>
            </div>
          </section>

          <section className="flex gap-[15px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[19px]">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-3">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Invitation details
                  </h2>
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-5">
                      <label
                        htmlFor="name"
                        className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                      >
                        Name
                      </label>
                      <Input
                        id="name"
                        name="name"
                        ref={nameRef}
                        placeholder="Enter a full name"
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
                        htmlFor="email"
                        className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                      >
                        Work email *
                      </label>
                      <Input
                        id="email"
                        name="email"
                        ref={emailRef}
                        type="email"
                        placeholder="name@example.org"
                        className={`${inputClassName(
                          !!errors.email,
                        )} placeholder:text-[#2C2C2C]`}
                      />
                      {errors.email && (
                        <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-5">
                      <label
                        htmlFor="role"
                        className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
                      >
                        Role *
                      </label>
                      <Select
                        value={role}
                        onValueChange={setRole}
                      >
                        <SelectTrigger
                          id="role"
                          className={`${inputClassName(
                            !!errors.role,
                          )} placeholder:text-[#4B5563] pr-[10px]`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                          <SelectItem value="EDITOR" className="text-[#2C2C2C]">
                            Editor
                          </SelectItem>
                          <SelectItem value="ADMIN" className="text-[#2C2C2C]">
                            Admin
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.role && (
                        <p className="font-switzer text-[11px] font-semibold leading-[15px] text-[#8F2825]">
                          {errors.role}
                        </p>
                      )}
                    </div>
                    <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                      The invitation will be sent to this work email.
                    </p>
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="flex w-[292px] shrink-0 flex-col gap-13">
              <SectionCard className="p-[15px_17px]">
                <div className="flex flex-col gap-3">
                  <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                    Dashboard access
                  </h2>
                  <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
                    Editor: website content only. Admin: content, private submissions, users, and settings.
                  </p>
                  <Link
                    href={routes.adminAccess}
                    className="flex items-center gap-[7px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red hover:underline"
                  >
                    View role permissions
                  </Link>
                </div>
              </SectionCard>

              <SectionCard className="p-[11px_13px]">
                <div className="flex flex-col gap-4">
                  <h2 className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                    User limit
                  </h2>
                  <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                    3 of 5 dashboard user seats are in use.
                  </p>
                </div>
              </SectionCard>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}
