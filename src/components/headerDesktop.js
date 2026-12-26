"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

const navItems = [
  { name: 'Events', href: routes.events },
  { name: 'Gallery', href: routes.gallery },
  { name: 'Books', href: routes.books },
  { name: 'Live Prayer', href: routes.livePrayer },
  { name: 'About Us', href: routes.aboutUs },
];

export default function HeaderDesktop({
  announcementActive = false,
  donateUrl,
  ministries = [],
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = '';
  }, [pathname]);

  return (
    <div className="hidden lg:block">
      <header
        onMouseLeave={() => setMenuOpen(false)}
        className={`fixed inset-x-0 z-50 mx-auto w-[calc(100%-48px)] max-w-[1191px] ${
          announcementActive ? 'top-[74px]' : 'top-[34px]'
        }`}
      >
        <div className="flex h-[100px] items-center justify-between rounded-[60px] border border-[#D4AF3733] bg-[#F5F1EDBF] px-8 py-4 backdrop-blur-[2px]">
          <Link href={routes.home} className="flex items-center gap-3">
            <Image
              src="/logo_HJM.png"
              alt="HJAMM"
              width={55}
              height={55}
              className="size-[55px] rounded-full object-cover"
            />
            <span>
              <span className="block font-gambetta text-[14px] font-bold text-[#423300]">
                HJM
              </span>
              <span className="block font-switzer text-[10px] font-extrabold uppercase tracking-[2px] text-[#8B3A3A]">
                Hearts of Jesus &amp; Mary ministries
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-8">
            <button
              type="button"
              onMouseEnter={() => setMenuOpen(true)}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-1.5 font-switzer text-[14px] font-medium text-[#2C2C2C]"
              aria-expanded={menuOpen}
            >
              Ministries
              {menuOpen ? (
                <ChevronUp aria-hidden="true" className="size-3" />
              ) : (
                <ChevronDown aria-hidden="true" className="size-3" />
              )}
            </button>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setMenuOpen(false)}
                className={`font-switzer text-[14px] font-medium tracking-[0.35px] ${
                  pathname === item.href
                    ? 'text-[#8B3A3A]'
                    : 'text-[#2C2C2C] hover:text-[#8B3A3A]'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {donateUrl ? (
            <Button asChild className="h-10 rounded-[24px] px-6 normal-case">
              <a href={donateUrl} target="_blank" rel="noreferrer">
                Donate today
              </a>
            </Button>
          ) : (
            <Button disabled className="h-10 rounded-[24px] px-6 normal-case">
              Donate today
            </Button>
          )}
        </div>

        {menuOpen && ministries.length > 0 && (
          <div
            onMouseEnter={() => setMenuOpen(true)}
            className="mt-3 overflow-hidden rounded-[30px] bg-[#F5F1EDF2] shadow-xl backdrop-blur-md"
          >
            <div className="grid grid-cols-3 gap-8 p-10">
              {ministries.map((ministry) => (
                <Link
                  key={ministry.id}
                  href={routes.ministryDetails(ministry.slug)}
                  className="rounded-[10px] p-3 hover:bg-white/60"
                >
                  <p className="font-gambetta text-[16px] font-bold text-[#2C2C2C]">
                    {ministry.name}
                  </p>
                  <p className="mt-1 line-clamp-1 font-switzer text-[12px] text-[#6B7280]">
                    {ministry.meetingSchedule || ministry.description}
                  </p>
                </Link>
              ))}
            </div>
            <Link
              href={routes.ministries}
              className="flex items-center justify-between border-t border-[#D4AF371A] bg-[#8B3A3A0D] px-12 py-4 font-switzer text-[10px] font-semibold uppercase tracking-[2px] text-[#8B3A3A]"
            >
              View all ministries
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        )}
      </header>
    </div>
  );
}
