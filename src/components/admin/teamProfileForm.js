'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import ContentImageUpload from '@/components/admin/contentImageUpload';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { createTeamMember, updateTeamMember } from '@/lib/adminTeamActions';
import { routes } from '@/routes';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-ink shadow-none';

// Shared Figma-aligned leadership profile form for add and edit.
export default function TeamProfileForm({ profile }) {
  const router = useRouter();
  const isEdit = Boolean(profile);
  const [isVisible, setIsVisible] = useState(
    isEdit ? profile.isVisible !== false : true,
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  async function saveForm(form, visibility = isVisible) {
    setPending(true);
    setErrors({});
    setMessage('');
    const formData = new FormData(form);
    formData.set('status', visibility ? 'PUBLISHED' : 'DRAFT');
    const result = profile
      ? await updateTeamMember(null, {
          profileId: profile.id,
          formData,
        })
      : await createTeamMember(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this profile.');
      return;
    }
    router.push(routes.adminTeam);
    router.refresh();
  }

  function submit(event) {
    event.preventDefault();
    saveForm(event.currentTarget);
  }

  function saveDraft(event) {
    setIsVisible(false);
    saveForm(event.currentTarget.form, false);
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminTeam}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Team and testimonials
        </Link>
        <form onSubmit={submit}>
          {isEdit && (
            <>
              <input
                type="hidden"
                name="currentPhotoUrl"
                value={profile.photoUrl || ''}
              />
              <input type="hidden" name="bio" value={profile.bio || ''} />
            </>
          )}
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? 'Edit leadership profile' : 'Add leadership profile'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {isEdit
                  ? `Update the information and order for ${profile.name}.`
                  : 'Create a leadership profile for the About Us page.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminTeam}>Cancel</Link>
              </Button>
              {!isEdit && (
                <Button
                  type="button"
                  variant="admin-outline"
                  size="sm"
                  disabled={pending}
                  onClick={(event) => saveDraft(event)}
                >
                  Save draft
                </Button>
              )}
              <Button type="submit" variant="admin" size="sm" disabled={pending}>
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Publish profile'}
              </Button>
            </div>
          </section>

          {message && (
            <section
              role="alert"
              className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px]"
            >
              <p className="font-switzer text-[13px] font-semibold text-admin-error-text">
                {message}
              </p>
            </section>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <SectionCard className="min-w-0 flex-1 p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Profile details
              </h2>
              <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
                Fields marked * are required.
              </p>
              <div className="mt-3 flex flex-col gap-3">
                <Field label="Full name *" error={errors.name}>
                  <Input
                    name="name"
                    defaultValue={profile?.name ?? ''}
                    placeholder="Sample ministry coordinator"
                    className={withError(fieldClass, errors.name)}
                  />
                </Field>
                <Field label="Role *" error={errors.title}>
                  <Input
                    name="title"
                    defaultValue={profile?.title ?? ''}
                    placeholder="Volunteer coordinator"
                    className={withError(fieldClass, errors.title)}
                  />
                </Field>
                <Field label="Display order" error={errors.sortOrder}>
                  <Input
                    name="displayOrder"
                    type="number"
                    min="0"
                    defaultValue={profile?.sortOrder ?? ''}
                    placeholder="Next available position"
                    className={withError(fieldClass, errors.sortOrder)}
                  />
                </Field>
              </div>
            </SectionCard>

            <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  {isEdit ? 'Visibility' : 'Publication'}
                </h2>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <Badge
                    variant="outline"
                    className={`rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
                      isVisible
                        ? 'bg-admin-success-bg text-admin-success-text'
                        : 'bg-admin-draft-bg text-admin-draft-text'
                    }`}
                  >
                    {isVisible ? 'Published' : 'Draft'}
                  </Badge>
                  <Switch
                    checked={isVisible}
                    onCheckedChange={setIsVisible}
                    aria-label="Profile visibility"
                  />
                </div>
                <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Switch off to hide this profile from About Us.
                </p>
              </SectionCard>
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Profile photo
                </h2>
                <div className="mt-3 rounded-[7px] border border-admin-border bg-admin-panel p-3">
                  <ContentImageUpload
                    kind="team"
                    initialUrl={profile?.photoUrl}
                    label={isEdit ? 'Replace photo' : 'Choose profile photo'}
                    buttonVariant={isEdit ? 'link' : 'outline'}
                    showHint={!isEdit}
                  />
                </div>
              </SectionCard>
            </aside>
          </section>
        </form>
      </div>
    </main>
  );
}

function withError(className, error) {
  return `${className} ${
    error ? 'border-admin-error-field bg-admin-error-bg' : ''
  }`;
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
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
