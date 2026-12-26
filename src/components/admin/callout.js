'use client';

import { ExternalLink, Lock, AlertCircle, CheckCircle, Info } from 'lucide-react';

import {
  Alert,
  AlertTitle,
  AlertDescription,
} from '@/components/ui/alert';

const iconMap = {
  externalLink: ExternalLink,
  lock: Lock,
  alertCircle: AlertCircle,
  checkCircle: CheckCircle,
  info: Info,
};

export default function Callout({ title, description, icon = 'info' }) {
  const Icon = iconMap[icon] || Info;

  return (
    <Alert
      className="flex items-center gap-10 rounded-[8px] bg-admin-panel px-[13px] py-[11px] border-0"
    >
      <Icon aria-hidden="true" className="size-[16px]" />
      <div className="flex flex-col gap-2">
        <AlertTitle
          className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark"
        >
          {title}
        </AlertTitle>
        <AlertDescription
          className="font-switzer text-[12px] leading-[17px] text-admin-muted"
        >
          {description}
        </AlertDescription>
      </div>
    </Alert>
  );
}
