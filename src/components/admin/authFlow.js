'use client';

import { useActionState, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const copy = {
  signIn: {
    eyebrow: 'Sign in',
    description:
      'Sign in with your staff account to manage the HJAMM website.',
  },
  resetPassword: {
    eyebrow: 'Reset your password',
    description:
      'Enter your work email and we’ll send you a secure password reset link.',
  },
  checkEmail: {
    eyebrow: 'Check your email',
    description:
      'If a staff account matches that address, a password reset link will arrive shortly.',
  },
  setPassword: {
    eyebrow: 'Set a new password',
    description:
      'Choose a new password to regain access to your staff account.',
  },
};

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <Image
        src="/admin-assets/hjamm-logo.png"
        alt="HJAMM"
        width={43}
        height={43}
        className="size-[43px] rounded-full object-cover"
      />
      <div className="flex flex-col">
        <span className="font-gambetta text-[18px] font-medium leading-[25px] text-[#722F2F]">
          HJAMM Admin
        </span>
        <span className="font-switzer text-[11px] leading-[15px] text-[#4B5563]">
          Hearts of Jesus &amp; Mary Ministries
        </span>
      </div>
    </div>
  );
}

function Artwork() {
  return (
    <aside className="hidden min-h-screen flex-col bg-[#722F2F] lg:flex">
      <div className="relative h-[60%] min-h-[550px] w-full">
        <Image
          src="/admin-assets/ministry-gathering.png"
          alt="A congregation raising their hands in worship"
          fill
          priority
          className="object-cover"
          sizes="46vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-[39px] py-[38px] text-white">
        <p className="font-switzer text-[11px] font-semibold tracking-[1.1px] text-[#F4D983]">
          HEARTS OF JESUS &amp; MARY MINISTRIES
        </p>
        <h2 className="max-w-[532px] font-gambetta text-[36px] font-medium leading-[49px]">
          Welcome to the ministry workspace.
        </h2>
        <p className="max-w-[532px] font-switzer text-[14px] leading-[19px]">
          Keep the website current and care for the people who reach out.
        </p>
      </div>
    </aside>
  );
}

function BackLink({ href }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-[#8B3A3A] transition-opacity hover:opacity-70"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to sign in
    </Link>
  );
}

function Field({ id, label, children }) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label
        htmlFor={id}
        className="font-switzer text-[12px] font-semibold text-[#2C2C2C]"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export default function AdminAuthFlow({
  mode,
  devAuthEnabled = false,
  devNext = '/admin/ministries',
  signInAction,
  requestResetAction,
  setPasswordAction,
  initialToken = '',
  initialEmail = '',
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [signInState, boundSignInAction] = useActionState(signInAction || (() => null), null);
  const [requestResetState, boundRequestResetAction] = useActionState(requestResetAction || (() => null), null);
  const [setPasswordState, boundSetPasswordAction] = useActionState(setPasswordAction || (() => null), null);
  const content = copy[mode];

  useEffect(() => {
    if (setPasswordState?.ok) {
      const timer = window.setTimeout(() => {
        router.replace('/admin/sign-in');
      }, 900);
      return () => window.clearTimeout(timer);
    }
  }, [router, setPasswordState?.ok]);

  function validatePasswords(event) {
    const formData = new FormData(event.currentTarget);
    if (formData.get('password') !== formData.get('confirmation')) {
      event.preventDefault();
      setPasswordError('The passwords do not match.');
      return;
    }
    setPasswordError('');
  }

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,710fr)_minmax(0,610fr)]">
      <section className="flex min-h-screen items-center justify-center px-6 py-10 lg:px-12">
        <div className="w-full max-w-[370px]" data-node-id={mode}>
          <Brand />

          <div className="mt-5 flex flex-col gap-1.5">
            <h1 className="font-gambetta text-[34px] font-medium leading-[46px] text-[#2C2C2C]">
              {content.eyebrow}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
              {content.description}
            </p>
          </div>

          {mode === 'signIn' && (
            <form
              action={boundSignInAction}
              className="mt-5 flex flex-col gap-4"
            >
              {signInState && !signInState.ok && (
                <p
                  id="signin-error"
                  role="alert"
                  className="font-switzer text-[12px] text-red-700"
                >
                  {signInState.message}
                </p>
              )}
              <Field id="work-email" label="Work email">
                <Input
                  id="work-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.org"
                  className="h-10 rounded-[6px] border-[#E8E3DD] px-2.5 py-2 text-[13px] text-[#4B5563] shadow-none placeholder:text-[#4B5563]"
                />
              </Field>

              <Field id="password" label="Password">
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    className="h-10 rounded-[6px] border-[#E8E3DD] px-2.5 pr-10 py-2 text-[13px] text-[#4B5563] shadow-none placeholder:text-[#4B5563]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B5563]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
              </Field>

              <div className="flex justify-end">
                <Link
                  href="/admin/reset-password"
                  className="font-switzer text-[12px] font-semibold text-[#8B3A3A] hover:opacity-70"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="h-10 rounded-[7px] px-3 py-2 text-[13px] font-semibold normal-case"
              >
                Sign in
              </Button>

              {devAuthEnabled && null}

              <p className="flex items-center gap-2 font-switzer text-[12px] font-semibold text-[#4B5563]">
                <LockKeyhole aria-hidden="true" className="size-4 text-[#8B3A3A]" />
                Authorised ministry staff only
              </p>
            </form>
          )}

          {mode === 'resetPassword' && (
            <form
              action={boundRequestResetAction}
              className="mt-5 flex flex-col gap-5"
            >
              {requestResetState && !requestResetState.ok && (
                <p
                  id="reset-error"
                  role="alert"
                  className="font-switzer text-[12px] text-red-700"
                >
                  {requestResetState.message}
                </p>
              )}
              {requestResetState && requestResetState.ok && (
                <p
                  id="reset-success"
                  className="font-switzer text-[12px] text-green-700"
                >
                  {requestResetState.message}
                </p>
              )}
              <Field id="reset-email" label="Work email">
                <Input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.org"
                  className="h-10 rounded-[6px] border-[#E8E3DD] px-2.5 py-2 text-[13px] text-[#4B5563] shadow-none placeholder:text-[#4B5563]"
                />
              </Field>

              <Button
                type="submit"
                className="h-10 rounded-[7px] px-3 py-2 text-[13px] font-semibold normal-case"
              >
                Send reset link
              </Button>
              <BackLink href="/admin/sign-in" />
            </form>
          )}

          {mode === 'checkEmail' && (
            <div className="mt-5 flex flex-col gap-4">
              <div className="rounded-[7px] bg-[#F5F1ED] px-[13px] py-[11px] font-switzer text-[12px] leading-[17px]">
                <p className="font-semibold text-[#722F2F]">
                  Didn’t receive it?
                </p>
                <p className="text-[#4B5563]">
                  Check your spam folder or go back to request another link.
                </p>
              </div>
              <Link
                href="/admin/reset-password"
                className="font-switzer text-[13px] font-semibold text-[#8B3A3A] hover:opacity-70"
              >
                Try another email
              </Link>
              <BackLink href="/admin/sign-in" />
            </div>
          )}

          {mode === 'setPassword' && (
            <form
              action={boundSetPasswordAction}
              onSubmit={validatePasswords}
              className="mt-5 flex flex-col gap-4"
            >
              <input
                type="hidden"
                name="token"
                defaultValue={initialToken}
              />
              <input
                type="hidden"
                name="email"
                defaultValue={initialEmail}
              />
              {setPasswordState && !setPasswordState.ok && (
                <p
                  id="setpassword-error"
                  role="alert"
                  className="font-switzer text-[12px] text-red-700"
                >
                  {setPasswordState.message}
                </p>
              )}
              {setPasswordState && setPasswordState.ok && (
                <p
                  id="setpassword-success"
                  className="font-switzer text-[12px] text-green-700"
                >
                  {setPasswordState.message}
                </p>
              )}
              <Field id="new-password" label="New password">
                <div className="relative">
                  <Input
                    id="new-password"
                    name="password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="Enter a new password"
                    className="h-10 rounded-[6px] border-[#E8E3DD] px-2.5 py-2 pr-10 text-[13px] text-[#4B5563] shadow-none placeholder:text-[#4B5563]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((visible) => !visible)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B5563]"
                    aria-label={
                      showNewPassword
                        ? 'Hide new password'
                        : 'Show new password'
                    }
                  >
                    {showNewPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
              </Field>

              <Field id="confirm-password" label="Confirm password">
                <div className="relative">
                  <Input
                    id="confirm-password"
                    name="confirmation"
                    type={showConfirmation ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="Enter your new password again"
                    aria-invalid={Boolean(passwordError)}
                    aria-describedby={
                      passwordError ? 'password-error' : undefined
                    }
                    className="h-10 rounded-[6px] border-[#E8E3DD] px-2.5 py-2 pr-10 text-[13px] text-[#4B5563] shadow-none placeholder:text-[#4B5563]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmation((visible) => !visible)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4B5563]"
                    aria-label={
                      showConfirmation
                        ? 'Hide password confirmation'
                        : 'Show password confirmation'
                    }
                  >
                    {showConfirmation ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
              </Field>

              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="font-switzer text-[12px] text-red-700"
                >
                  {passwordError}
                </p>
              )}

              <Button
                type="submit"
                className="h-10 rounded-[7px] px-3 py-2 text-[13px] font-semibold normal-case"
              >
                Update password
              </Button>
              <BackLink href="/admin/sign-in" />
            </form>
          )}
        </div>
      </section>
      <Artwork />
    </main>
  );
}
