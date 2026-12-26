import Link from 'next/link';
import { Video } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function LiveSessionPop({ onClose, title, youtubeUrl }) {
  return (
    <div className="w-full md:w-[520px]">
      <div className="flex flex-col gap-2 bg-[#F5F1ED] p-10">
        <h3 className="font-switzer text-[10px] font-bold uppercase leading-4 tracking-[3.5px] text-[#8B3A3A]">
          Live in progress
        </h3>
        <h2 className="font-gambetta text-[28px] leading-[32px] text-[#2C2C2C] md:text-[36px]">
          {title || 'Live prayer session'}
        </h2>
      </div>

      <div className="bg-white px-8 py-8 text-center md:px-12">
        <div className="flex flex-col items-center gap-4 rounded-[10px] bg-[#F5F1ED] p-8">
          <Video aria-hidden="true" className="size-10 text-red-600" />
          <h3 className="font-gambetta text-[18px] font-bold tracking-[-0.1px] text-[#2C2C2C]">
            Join on YouTube
          </h3>
          <p className="font-gambetta text-[12px] text-[#6B7280] md:text-[14px]">
            Watch the live prayer session and participate in the community chat.
          </p>
          {youtubeUrl ? (
            <Button asChild className="h-[43px] text-[10px] md:text-[12px]">
              <Link
                href={youtubeUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onClose}
              >
                Join live session
              </Link>
            </Button>
          ) : (
            <Button disabled className="h-[43px] text-[10px] md:text-[12px]">
              Stream unavailable
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
