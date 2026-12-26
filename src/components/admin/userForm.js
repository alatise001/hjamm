'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import {
  inviteUser,
  removeDashboardUser,
  updateDashboardUser,
} from '@/lib/adminAccessActions';
import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-ink shadow-none';

// Shared Figma-aligned invite/manage form for authorized dashboard users.
export default function UserForm({ profile, userCount = 0 }) {
  const router = useRouter();
  const isEdit = Boolean(profile);
  const [role, setRole] = useState(profile?.role || 'EDITOR');
  const [isActive, setIsActive] = useState(profile?.isActive !== false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [inviteLink, setInviteLink] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage('');
    const formData = new FormData(event.currentTarget);
    formData.set('role', role);
    if (profile) {
      formData.set('id', profile.id);
      formData.set('isActive', String(isActive));
    }

    const result = profile
      ? await updateDashboardUser(null, formData)
      : await inviteUser(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this user.');
      return;
    }
    if (profile) {
      router.push(routes.adminAccess);
      router.refresh();
      return;
    }
    setMessage(result.message || 'Invitation created.');
    setInviteLink(result.link);
  }

  async function removeUser() {
    setPending(true);
    setMessage('');
    const formData = new FormData();
    formData.set('id', profile.id);
    const result = await removeDashboardUser(null, formData);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message || 'Unable to remove this user.');
      return;
    }
    router.push(routes.adminAccess);
    router.refresh();
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminAccess}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Access and roles
        </Link>
        <form onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? 'Manage dashboard user' : 'Invite dashboard user'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {isEdit
                  ? `Review ${profile.name || profile.email}'s access and account status.`
                  : 'Send an invitation to an authorised ministry staff member.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminAccess}>Cancel</Link>
              </Button>
              <Button type="submit" variant="admin" size="sm" disabled={pending}>
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Send invitation'}
              </Button>
            </div>
          </section>

          {message && (
            <section
              role={inviteLink ? 'status' : 'alert'}
              className={`mt-[19px] rounded-[7px] border px-[13px] py-[11px] ${
                inviteLink
                  ? 'border-admin-success-bg bg-admin-success-bg text-admin-success-text'
                  : 'border-admin-error-border bg-admin-error-bg text-admin-error-text'
              }`}
            >
              <p className="font-switzer text-[13px] font-semibold">{message}</p>
              {inviteLink && (
                <a
                  href={inviteLink}
                  className="mt-2 block break-all font-switzer text-[12px] underline"
                >
                  {inviteLink}
                </a>
              )}
            </section>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <SectionCard className="min-w-0 flex-1 p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                {isEdit ? 'User details' : 'Invitation details'}
              </h2>
              <div className="mt-3 flex flex-col gap-3">
                <Field label="Name" error={errors.name}>
                  <Input
                    name="name"
                    defaultValue={profile?.name ?? ''}
                    placeholder="Enter a full name"
                    className={withError(fieldClass, errors.name)}
                    readOnly={isEdit}
                  />
                </Field>
                <Field label="Work email *" error={errors.email}>
                  <Input
                    name="email"
                    type="email"
                    defaultValue={profile?.email ?? ''}
                    placeholder="name@example.org"
                    className={withError(fieldClass, errors.email)}
                    required={!isEdit}
                    readOnly={isEdit}
                  />
                </Field>
                <Field label="Role *" error={errors.role}>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger
                      className={`${withError(fieldClass, errors.role)} w-full`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EDITOR">Editor</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                {!isEdit && (
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    The invitation link is generated for this work email.
                  </p>
                )}
              </div>
            </SectionCard>

            <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Dashboard access
                </h2>
                <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Editor: website content only. Admin: content, private
                  submissions, users, and settings.
                </p>
                <Link
                  href={routes.adminRolePermissions}
                  className="mt-2 inline-flex font-switzer text-[12px] font-semibold text-admin-red hover:underline"
                >
                  View role permissions
                </Link>
              </SectionCard>

              {isEdit && (
                <>
                  <SectionCard className="p-[15px_17px]">
                    <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                      Account status
                    </h2>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <Badge
                        variant="outline"
                        className={`rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
                          isActive
                            ? 'bg-admin-success-bg text-admin-success-text'
                            : 'bg-admin-draft-bg text-admin-draft-text'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Switch
                        checked={isActive}
                        onCheckedChange={setIsActive}
                        aria-label="Account active"
                      />
                    </div>
                  </SectionCard>
                  <SectionCard className="p-[15px_17px]">
                    <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                      Remove user
                    </h2>
                    <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                      Permanently remove this dashboard account. The email can
                      be invited again later.
                    </p>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          variant="admin-outline"
                          size="sm"
                          className="mt-3"
                          disabled={pending}
                        >
                          Remove user
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Remove {profile.name || profile.email}?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This permanently removes the account and its active
                            sign-in sessions. Audit history remains, and the
                            same email can be invited again.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={removeUser}
                            className="bg-admin-red text-white hover:bg-admin-red-dark"
                          >
                            Remove user
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </SectionCard>
                </>
              )}

              {!isEdit && (
                <SectionCard className="bg-admin-panel p-[11px_13px]">
                  <h2 className="font-switzer text-[12px] font-semibold text-admin-red-dark">
                    User limit
                  </h2>
                  <p className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-muted">
                    {userCount} dashboard user{userCount === 1 ? '' : 's'} are
                    currently in use.
                  </p>
                </SectionCard>
              )}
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
