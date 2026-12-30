import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/header';
import localFont from 'next/font/local';
import Footer from '@/components/footer';
import HeaderDesktop from '@/components/headerDesktop';
import { Toaster } from '@/components/ui/sonner';
import SiteChrome from '@/components/siteChrome';
import AnnouncementBanner from '@/components/announcementBanner';
import { MotionProvider } from '@/components/motionPrimitives';
import { getPublicSiteSettings } from '@/lib/data/public/settings';
import { getPublicMinistries } from '@/lib/data/public/ministries';
import { Analytics } from '@vercel/analytics/next';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const gambetta = localFont({
  src: [
    {
      path: './fonts/Gambetta-Variable.woff2',
      style: 'normal',
    },
    {
      path: './fonts/Gambetta-VariableItalic.woff2',
      style: 'italic',
    },
  ],
  variable: '--font-gambetta',
  display: 'swap',
});

const switzer = localFont({
  src: [
    {
      path: './fonts/Switzer-Variable.woff2',
      style: 'normal',
    },
    {
      path: './fonts/Switzer-VariableItalic.woff2',
      style: 'italic',
    },
  ],
  variable: '--font-switzer',
  display: 'swap',
});
export const metadata = {
  title: 'HJAMM - Hearts of Jesus & Mary ministries',
  description: 'A Place of Prayer, Healing, and Encounter with Christ.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }) {
  const [settings, ministries] = await Promise.all([
    getPublicSiteSettings(),
    getPublicMinistries(),
  ]);
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${gambetta.variable} ${switzer.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <MotionProvider>
          <SiteChrome>
            <AnnouncementBanner settings={settings} />
            <Header announcementActive={settings.announcementActive} />
            <HeaderDesktop
              announcementActive={settings.announcementActive}
              donateUrl={settings.donateUrl}
              ministries={ministries}
            />
          </SiteChrome>
          {children}
          <Analytics />
          <SiteChrome>
            <Toaster position="top-center" />
            <Footer settings={settings} />
          </SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}
