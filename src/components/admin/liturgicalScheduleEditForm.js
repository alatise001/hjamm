'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

export default function LiturgicalScheduleEditForm({ entry, action }) {
  const router = useRouter();

  const handleCancel = () => {
    router.push(routes.adminLiturgicalSessions);
  };

  return (
    <form
      action={action}
      className="flex flex-col gap-[19px]"
    >
      <input type="hidden" name="scheduleEntryId" value={entry.id} />

      <Link
        href={routes.adminLiturgicalSessions}
        onClick={(event) => {
          event.preventDefault();
          handleCancel();
        }}
        className="flex items-center gap-7"
      >
        <span className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-red">
          ←
        </span>
        <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
          Liturgical schedule
        </span>
      </Link>

      <section className="flex items-center justify-between gap-9">
        <div className="flex flex-col gap-3">
          <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
            Edit session
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Update the recurring {entry.title} livestream.
          </p>
        </div>
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
          >
            Cancel
          </button>
          <Button type="submit" variant="admin" size="sm">
            Save changes
          </Button>
        </div>
      </section>

      <section className="flex gap-[15px]">
        <section className="flex flex-col gap-[13px] flex-1">
          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <div className="flex flex-col gap-3">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Session details
              </h2>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                Fields marked * are required.
              </p>
            </div>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Title *
              </label>
              <input
                name="title"
                type="text"
                defaultValue={entry.title}
                className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                required
              />
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Description
              </label>
              <textarea
                name="description"
                defaultValue={entry.description}
                className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                rows={3}
              />
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                YouTube link
              </label>
              <input
                name="youtubeUrl"
                type="url"
                defaultValue={entry.youtubeUrl}
                className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
              />
            </section>
          </section>

          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Schedule and recurrence
            </h2>

            <section className="flex items-center gap-[12px]">
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Starts on *
                </label>
                <input
                  name="onDate"
                  type="date"
                  defaultValue={entry.onDate}
                  className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                  required
                />
              </section>
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Time *
                </label>
                <input
                  name="time"
                  type="time"
                  defaultValue={entry.time}
                  className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                  required
                />
              </section>
            </section>

            <section className="flex items-center gap-[12px]">
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Timezone *
                </label>
                <select
                  name="timezone"
                  defaultValue={entry.timezone}
                  className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                >
                  <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                </select>
              </section>
              <section className="flex flex-col gap-5 flex-1">
                <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                  Repeat
                </label>
                <select
                  name="daysOfWeek"
                  defaultValue={entry.daysOfWeek?.join(',')}
                  className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
                >
                  <option value="">Does not repeat</option>
                  <option value="0,1,2,3,4,5,6">Daily</option>
                  <option value="0,2,4,6">Weekly</option>
                  <option value="0">Monthly</option>
                </select>
              </section>
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                End recurrence
              </label>
              <input
                name="endRecurrence"
                type="text"
                placeholder="Never"
                className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted"
              />
            </section>
          </section>
        </section>

        <section className="flex flex-col gap-[13px] w-[292px]">
          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Publication
            </h2>
            <span className="inline-flex items-center rounded-full bg-admin-success-bg text-admin-success-text px-[9px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
              Published
            </span>
            <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
              Timing and YouTube changes apply to all future occurrences of this recurring session.
            </p>
          </section>
        </section>
      </section>
    </form>
  );
}
