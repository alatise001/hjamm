'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { signOut } from '@/lib/adminAuthActions';

const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      {
        label: 'Overview',
        href: '/admin',
        icon: '/admin-assets/overview.svg',
      },
      {
        label: 'Submissions inbox',
        href: '/admin/submissions',
        icon: '/admin-assets/submissions.svg',
        count: true,
      },
    ],
  },
  {
    label: 'WEBSITE CONTENT',
    items: [
      {
        label: 'Events',
        href: '/admin/events',
        icon: '/admin-assets/events.svg',
      },
      {
        label: 'Ministries',
        href: '/admin/ministries',
        icon: '/admin-assets/ministries.svg',
      },
      {
        label: 'Prayer lines',
        href: '/admin/prayer-lines',
        icon: '/admin-assets/prayer-lines.svg',
      },
      {
        label: 'Liturgical schedule',
        href: '/admin/schedule',
        icon: '/admin-assets/schedule.svg',
      },
      {
        label: 'Gallery',
        href: '/admin/gallery',
        icon: '/admin-assets/gallery.svg',
      },
      {
        label: 'Books',
        href: '/admin/books',
        icon: '/admin-assets/books.svg',
      },
      {
        label: 'Team and testimonials',
        href: '/admin/team',
        icon: '/admin-assets/team.svg',
      },
    ],
  },
  {
    label: 'ADMINISTRATION',
    items: [
      {
        label: 'Site settings',
        href: '/admin/settings',
        icon: '/admin-assets/settings.svg',
      },
      {
        label: 'Access and roles',
        href: '/admin/access',
        icon: '/admin-assets/access.svg',
      },
      {
        label: 'Recently deleted',
        href: '/admin/deleted',
        icon: '/admin-assets/deleted.svg',
      },
    ],
  },
];

function SidebarContent({ submissionCount = 0, user }) {
  const pathname = usePathname();

  return (
    <>
      <Link href="/admin" className="flex items-center gap-2 px-1 pb-2">
        <Image
          src="/admin-assets/hjamm-logo.png"
          alt=""
          width={36}
          height={36}
          className="size-9 rounded-full object-cover"
        />
        <span className="flex flex-col">
          <span className="font-gambetta text-[16px] font-medium leading-[22px] text-[#722F2F]">
            HJAMM Admin
          </span>
          <span className="font-switzer text-[11px] leading-[15px] text-[#4B5563]">
            Ministry workspace
          </span>
        </span>
      </Link>

      <div className="h-px w-full bg-[#E8E3DD]" />

      {navigation.map((section) => {
        const items = user && user.role === 'ADMIN'
          ? section.items
          : section.items.filter(
              (item) =>
                item.href !== '/admin/settings' &&
                item.href !== '/admin/access' &&
                item.href !== '/admin/deleted' &&
                item.href !== '/admin/submissions',
            );
        if (items.length === 0) return null;
        return (
          <nav key={section.label} aria-label={section.label} className="flex flex-col gap-[3px]">
            <p className="px-2 pb-1 pt-px font-switzer text-[10px] font-semibold tracking-[1px] text-[#4B5563]">
              {section.label}
            </p>
            {items.map((item) => {
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : item.href === '/admin/team'
                    ? pathname === '/admin/team' ||
                      pathname.startsWith('/admin/team/') ||
                      pathname === '/admin/testimonials'
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-[6px] px-2 py-[7px] font-switzer text-[12px] transition-colors ${
                    active
                      ? 'bg-[#F6EAE7] font-semibold text-[#722F2F]'
                      : 'text-[#2C2C2C] hover:bg-[#F5F1ED]'
                  }`}
                >
                  <Image
                    src={item.icon}
                    alt=""
                    width={16}
                    height={16}
                    className="size-4"
                  />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {item.count && submissionCount > 0 && (
                    <span className="rounded-full bg-[#F6EAE7] px-2 py-[3px] font-semibold text-[11px] leading-[15px] text-[#722F2F]">
                      {submissionCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        );
      })}

      <div className="flex-1" />
      <div className="h-px w-full bg-[#E8E3DD]" />
      <div className="flex items-center gap-2 px-1 py-1">
        <Image
          src="/admin-assets/access-small.svg"
          alt=""
          width={19}
          height={19}
          className="size-[19px]"
        />
        <span className="flex flex-1 flex-col font-switzer">
          <span className="text-[12px] font-semibold leading-[17px] text-[#2C2C2C]">
            {user?.name || user?.email || 'Ministry staff'}
          </span>
          <span className="text-[11px] leading-[15px] text-[#4B5563]">
            {user?.role === 'ADMIN' ? 'Admin access' : 'Editor access'}
          </span>
        </span>
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 font-switzer text-[11px] font-semibold text-admin-red hover:bg-admin-panel"
            aria-label="Sign out of the admin dashboard"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}

export default function AdminShell({
  children,
  submissionCount,
  showNavigation = true,
  user,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const breadcrumbLabel =
    pathname === '/admin/submissions'
      ? 'Submissions inbox'
      : pathname.startsWith('/admin/events')
        ? 'Events'
        : pathname === '/admin/ministries' ||
          pathname.startsWith('/admin/ministries/')
          ? 'Ministries'
          : pathname === '/admin/gallery'
            ? 'Gallery'
            : pathname === '/admin/team' ||
              pathname.startsWith('/admin/team/') ||
              pathname === '/admin/testimonials'
              ? 'Team and testimonials'
                : pathname === '/admin/settings'
                  ? 'Site settings'
                    : pathname === '/admin/access' ||
                      pathname.startsWith('/admin/access/')
                    ? 'Access and roles'
                    : pathname === '/admin/deleted' ||
                      pathname.startsWith('/admin/deleted/')
                      ? 'Recently deleted'
                      : 'Overview';

  return (
    <div
      className={`min-h-screen bg-[#FAF8F5] text-[#2C2C2C] ${
        showNavigation ? 'lg:grid lg:grid-cols-[236px_minmax(0,1fr)]' : ''
      }`}
    >
      {showNavigation && (
        <aside className="hidden min-h-screen flex-col gap-[15px] border-r border-[#E8E3DD] bg-white px-[14px] pb-4 pt-[22px] lg:flex">
            <SidebarContent submissionCount={submissionCount} user={user} />
        </aside>
      )}

      <div className="min-w-0">
        <header
          className={`flex h-[63px] items-center justify-between border-b border-[#E8E3DD] bg-white ${
            showNavigation ? 'px-4 lg:px-8' : 'px-[30px]'
          }`}
        >
          {showNavigation && (
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-md p-2 text-[#722F2F] lg:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          )}
          <div
            className={`items-center gap-2 font-switzer text-[13px] ${
              showNavigation ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <span className="text-[#4B5563]">Workspace</span>
            <span className="text-[#4B5563]">/</span>
            <span className="font-semibold">{breadcrumbLabel}</span>
          </div>
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex h-[38px] items-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] font-switzer text-[13px] font-semibold text-[#8B3A3A]"
          >
            View website
            <Image
              src="/admin-assets/external.svg"
              alt=""
              width={15}
              height={15}
              className="size-[15px]"
            />
          </Link>
        </header>

        {showNavigation && menuOpen && (
          <aside className="fixed inset-x-0 bottom-0 top-[63px] z-40 flex flex-col gap-[15px] overflow-y-auto border-b border-[#E8E3DD] bg-white px-4 py-5 lg:hidden">
            <SidebarContent submissionCount={submissionCount} user={user} />
          </aside>
        )}

        {children}
      </div>
    </div>
  );
}
