import { Globe, Phone, Users, Video, Webcam } from 'lucide-react';

const PLATFORM_ICONS = {
  PHONE: Phone,
  ZOOM: Video,
  GOOGLE_MEET: Webcam,
  MICROSOFT_TEAMS: Users,
  OTHER: Globe,
};

/**
 * Renders the lucide-react icon for a prayer line's connection/meeting platform.
 * Props: platform ('PHONE' | 'ZOOM' | 'GOOGLE_MEET' | 'MICROSOFT_TEAMS' | 'OTHER'), className.
 */
export default function MeetingPlatformIcon({
  platform = 'PHONE',
  className = 'size-4',
}) {
  const Icon = PLATFORM_ICONS[platform] ?? Globe;
  return <Icon aria-hidden="true" className={className} />;
}
