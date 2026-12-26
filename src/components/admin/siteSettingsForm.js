'use client';

import { useActionState, useState } from 'react';
import { ExternalLink } from 'lucide-react';

import { updateAdminSettings } from '@/lib/adminSettingsActions';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-muted shadow-none';

// Phase 9 settings editor for the single public SiteSettings record.
export default function SiteSettingsForm({ settings, saved }) {
  const [state, formAction, pending] = useActionState(updateAdminSettings, null);
  const [announcementActive, setAnnouncementActive] = useState(
    settings?.announcementActive ?? false,
  );
  const errors = state?.fieldErrors || {};
  const showSaved = saved || state?.ok;

  return (
    <form action={formAction} className="flex flex-col gap-[19px]">
      <PageHeader
        title="Site settings"
        description="Manage public contact details, website links, footer copy and announcements."
        action={
          <Button type="submit" variant="admin" size="sm" disabled={pending}>
            {pending ? 'Saving…' : 'Save settings'}
          </Button>
        }
      />

      {showSaved && (
        <section
          role="status"
          className="rounded-[7px] bg-admin-success-bg px-[13px] py-[10px] font-switzer text-[12px] text-admin-success-text"
        >
          Settings saved successfully.
        </section>
      )}

      {state && !state.ok && (
        <section
          role="alert"
          className="rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px]"
        >
          <p className="font-switzer text-[14px] font-semibold text-admin-error-text">
            Couldn’t save settings
          </p>
          <p className="font-switzer text-[13px] text-admin-error-text">
            {state.message || 'Correct the highlighted fields and try again.'}
          </p>
        </section>
      )}

      <section className="flex flex-col gap-[15px] lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Contact & links
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Contact email" error={errors.contactEmail}>
                <Input
                  name="contactEmail"
                  type="email"
                  defaultValue={settings?.contactEmail ?? ''}
                  placeholder="contact@example.org"
                  className={withError(fieldClass, errors.contactEmail)}
                />
              </Field>
              <Field label="Contact phone" error={errors.contactPhone}>
                <Input
                  name="contactPhone"
                  defaultValue={settings?.contactPhone ?? ''}
                  placeholder="+234 800 000 0000"
                  className={withError(fieldClass, errors.contactPhone)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address" error={errors.address}>
                  <Input
                    name="address"
                    defaultValue={settings?.address ?? ''}
                    placeholder="Ministry address"
                    className={withError(fieldClass, errors.address)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field
                  label="External donation link"
                  error={errors.donateUrl}
                >
                  <div className="relative">
                    <Input
                      name="donateUrl"
                      type="url"
                      defaultValue={settings?.donateUrl ?? ''}
                      placeholder="https://example.org/donate"
                      className={`${withError(fieldClass, errors.donateUrl)} pr-9`}
                    />
                    <ExternalLink
                      aria-hidden="true"
                      className="absolute right-3 top-3 size-4 text-admin-muted"
                    />
                  </div>
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Social links
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['Instagram', 'instagramUrl', settings?.instagramUrl],
                ['Facebook', 'facebookUrl', settings?.facebookUrl],
                ['YouTube', 'youtubeUrl', settings?.youtubeUrl],
                ['TikTok', 'tiktokUrl', settings?.tiktokUrl],
              ].map(([label, name, value]) => (
                <Field key={name} label={label} error={errors[name]}>
                  <Input
                    name={name}
                    type="url"
                    defaultValue={value ?? ''}
                    placeholder="https://…"
                    className={withError(fieldClass, errors[name])}
                  />
                </Field>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Footer text
            </h2>
            <Field label="Website footer" error={errors.footerText}>
              <Textarea
                name="footerText"
                defaultValue={settings?.footerText ?? ''}
                placeholder="Write the short ministry description shown in the footer."
                className="mt-2 min-h-[82px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] shadow-none"
              />
            </Field>
          </SectionCard>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
          <SectionCard className="p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Announcement banner
            </h2>
            <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
              The banner appears across the public website when switched on.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                Show announcement
              </span>
              <Switch
                checked={announcementActive}
                onCheckedChange={setAnnouncementActive}
                aria-label="Show announcement banner"
              />
              <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                {announcementActive ? 'On' : 'Off'}
              </span>
            </div>
            <input
              type="hidden"
              name="announcementActive"
              value={String(announcementActive)}
            />
            <div className="mt-3">
              <Field label="Message" error={errors.announcementText}>
                <Input
                  name="announcementText"
                  defaultValue={settings?.announcementText ?? ''}
                  placeholder="Advert services are now on the calendar."
                  className={withError(
                    fieldClass,
                    errors.announcementText,
                  )}
                />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Optional link" error={errors.announcementUrl}>
                <Input
                  name="announcementUrl"
                  type="url"
                  defaultValue={settings?.announcementUrl ?? ''}
                  placeholder="https://hjamm.org/events"
                  className={withError(fieldClass, errors.announcementUrl)}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard className="bg-admin-panel p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Before saving
            </h2>
            <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
              Changes to settings can affect every public page. Confirm contact
              details and links with HJAMM before publishing.
            </p>
          </SectionCard>
        </aside>
      </section>
    </form>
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
