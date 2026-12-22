'use client';

import { useActionState, useState } from 'react';

import { updateAdminSettings } from '@/lib/adminSettingsActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import SectionCard from '@/components/admin/sectionCard';

const inputClassName = `border-none bg-transparent p-0 h-auto text-[12px] leading-[17px] text-[#2C2C2C] focus:ring-0 focus-visible:ring-0`;

function FieldRow({ label, name, defaultValue, suffix }) {
  return (
    <div className="flex items-center gap-8 rounded-[6px] border border-admin-border bg-white px-[9px] py-[10px]">
      <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
        {label}
      </span>
      <Input
        name={name}
        defaultValue={defaultValue ?? ''}
        className={`${inputClassName} flex-1`}
      />
      {suffix}
    </div>
  );
}

export default function SiteSettingsForm({ settings, saved }) {
  const [state, formAction] = useActionState(updateAdminSettings, null);
  const [announcementToggle, setAnnouncementToggle] = useState(
    settings?.announcementActive ?? false,
  );

  return (
    <form action={formAction} className="flex flex-col gap-[19px]">
      <section className="flex items-center justify-between gap-[12px]">
        <div className="flex flex-col gap-3">
          <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
            Site settings
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Manage public contact details, website links, footer copy and announcements.
          </p>
        </div>
        <Button type="submit" variant="admin" size="sm">
          Save settings
        </Button>
      </section>

      {saved && (
        <section className="flex items-center gap-7 rounded-[7px] bg-[#E5F1E9] px-[13px] py-[10px] text-[#225943]">
          <span className="font-switzer text-[12px] leading-[17px]">
            Settings saved successfully.
          </span>
        </section>
      )}

      {state && !state.ok && (
        <section className="flex items-center gap-11 rounded-[7px] border border-[#EAC1BA] bg-[#FCF1EE] px-[13px] py-[11px]">
          <section className="flex items-center gap-2 rounded-full bg-[#8F2825] px-2 py-[7px]">
            <span className="font-switzer text-[11px] font-semibold leading-[17px] text-white">
              !
            </span>
          </section>
          <div className="flex flex-col gap-2">
            <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
              Couldn&apos;t save settings
            </p>
            <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
              Please correct the highlighted fields and try again.
            </p>
          </div>
        </section>
      )}

      <section className="flex gap-[15px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Contact & links
              </h2>
              <div className="flex flex-col gap-5">
                <FieldRow
                  label="Contact email"
                  name="contactEmail"
                  defaultValue={settings?.contactEmail}
                />
                <FieldRow
                  label="Contact phone"
                  name="contactPhone"
                  defaultValue={settings?.contactPhone}
                />
                <FieldRow
                  label="External donation link"
                  name="donateUrl"
                  defaultValue={settings?.donateUrl}
                  suffix={
                    <span className="text-[12px] leading-[17px] text-[#4B5563]">
                      ↗
                    </span>
                  }
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Social links
              </h2>
              <div className="flex flex-col gap-5">
                <FieldRow
                  label="Instagram"
                  name="instagramUrl"
                  defaultValue={settings?.instagramUrl}
                />
                <FieldRow
                  label="Facebook"
                  name="facebookUrl"
                  defaultValue={settings?.facebookUrl}
                />
                <FieldRow
                  label="YouTube"
                  name="youtubeUrl"
                  defaultValue={settings?.youtubeUrl}
                />
                <FieldRow
                  label="TikTok"
                  name="tiktokUrl"
                  defaultValue={settings?.tiktokUrl}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Footer text
              </h2>
              <div className="flex flex-col gap-5">
                <FieldRow
                  label="Website footer"
                  name="footerText"
                  defaultValue={settings?.footerText}
                />
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="flex w-[360px] shrink-0 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Announcement banner
              </h2>
              <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
                The banner appears across the public website when switched on.
              </p>
              <div className="flex items-center gap-8">
                <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Show announcement
                </span>
                <Switch
                  checked={announcementToggle}
                  onCheckedChange={setAnnouncementToggle}
                />
                <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  {announcementToggle ? 'On' : 'Off'}
                </span>
              </div>
              <input
                type="hidden"
                name="announcementActive"
                value={String(announcementToggle)}
              />
              <FieldRow
                label="Message"
                name="announcementText"
                defaultValue={settings?.announcementText}
              />
              <FieldRow
                label="Optional link"
                name="announcementUrl"
                defaultValue={settings?.announcementUrl}
              />
            </div>
          </SectionCard>

          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Before saving
              </h2>
              <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
                Changes to settings can affect every public page. Confirm contact details and links with HJAMM before publishing.
              </p>
            </div>
          </SectionCard>
        </div>
      </section>
    </form>
  );
}
