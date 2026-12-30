import Image from 'next/image';
import Link from 'next/link';

import {
  EditorialDivider,
  EditorialReveal,
} from '@/components/motionPrimitives';
import { routes } from '@/routes';

export default function Footer({ settings }) {
  const currentYear = new Date().getFullYear();
  const socials = [
    [settings?.facebookUrl, '/facebook.svg', 'Facebook'],
    [settings?.youtubeUrl, '/youtube.svg', 'YouTube'],
    [settings?.instagramUrl, '/instagram.svg', 'Instagram'],
    [settings?.tiktokUrl, '/tiktok.svg', 'TikTok'],
  ].filter(([url]) => Boolean(url));

  return (
    <footer className="border-t border-[#D4AF371A] bg-[#F5F1ED] px-6 pb-8 pt-16 md:px-12 md:pt-20">
      <EditorialReveal className="mx-auto grid max-w-[1280px] gap-12 md:grid-cols-4 md:gap-10">
        <div className="flex flex-col gap-6 md:col-span-2">
          <Link href={routes.home} className="flex items-center gap-3">
            <Image
              src="/logo_HJM.png"
              alt="HJAMM"
              width={30}
              height={30}
              className="size-[30px] rounded-full object-cover"
            />
            <span className="font-switzer text-[24px] font-medium tracking-[-0.6px] text-[#2C2C2C]">
              Hearts of Jesus &amp; Mary
            </span>
          </Link>
          <p className="max-w-[384px] font-switzer text-[16px] leading-[26px] text-[#6B7280]">
            {settings?.footerText}
          </p>
          <div className="flex gap-4">
            {socials.map(([url, src, alt]) => (
              <a
                key={src}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-[#6B728029]"
                aria-label={alt}
              >
                <Image src={src} alt="" width={20} height={20} />
              </a>
            ))}
          </div>
          {settings?.contactEmail && (
            <a
              href={`mailto:${settings.contactEmail}`}
              className="font-switzer text-[16px] text-[#4B5563] underline"
            >
              Contact Us
            </a>
          )}
        </div>

        <FooterColumn
          title="Sanctuary"
          links={[
            ['Ministries', routes.ministries],
            ['Books', routes.books],
            ['Live Events', routes.events],
            ['Volunteer', `${routes.home}#mission`],
          ]}
        />
        <FooterColumn
          title="Connect"
          links={[
            ['Gallery', routes.gallery],
            ['Events', routes.events],
            ['About Us', routes.aboutUs],
            ['Live Prayer', routes.livePrayer],
          ]}
        />
      </EditorialReveal>

      <EditorialDivider origin="left" className="mx-auto mt-14 h-px max-w-[1280px] bg-[#D4AF371A]" />
      <EditorialReveal
        delay={0.08}
        y={10}
        className="mx-auto flex max-w-[1280px] flex-col gap-5 pt-10 text-center md:flex-row md:items-center md:justify-between md:text-left"
      >
        <p className="font-switzer text-[14px] italic text-[#9CA3AF]">
          May the Sacred Heart of Jesus and the Immaculate Heart of Mary be
          praised forever.
        </p>
        <p className="font-switzer text-[14px] text-[#9CA3AF]">
          © {currentYear} {' '}Hearts of Jesus &amp; Mary Ministries. All Rights
          Reserved.
        </p>
      </EditorialReveal>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div className="flex flex-col gap-6">
      <h3 className="font-switzer text-[14px] font-bold uppercase tracking-[2.8px] text-[#8B3A3A]">
        {title}
      </h3>
      <nav className="flex flex-col gap-4">
        {links.map(([label, href]) => (
          <Link
            key={label}
            href={href}
            className="font-switzer text-[16px] leading-6 text-[#4B5563] hover:text-[#8B3A3A]"
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
