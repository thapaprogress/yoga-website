import React from 'react';
import { Clock, Coffee, Moon, Sun, Sunset } from 'lucide-react';

/** Colour tone used for the timetable period icons per surface. */
type IconTone = 'modal' | 'page';

const PERIOD_ICONS = {
  Morning: { Icon: Sun, color: { modal: 'text-amber-500', page: 'text-amber-600' } },
  Midday: { Icon: Coffee, color: { modal: 'text-stone-600', page: 'text-stone-600' } },
  Afternoon: { Icon: Sunset, color: { modal: 'text-orange-500', page: 'text-orange-600' } },
  Evening: { Icon: Moon, color: { modal: 'text-indigo-400', page: 'text-indigo-500' } },
} as const;

interface SchedulePeriodIconProps {
  period: string;
  tone?: IconTone;
}

export const SchedulePeriodIcon: React.FC<SchedulePeriodIconProps> = ({ period, tone = 'modal' }) => {
  const entry = PERIOD_ICONS[period as keyof typeof PERIOD_ICONS];
  if (!entry) return <Clock className="w-4 h-4 text-[#2C392D]" />;

  const { Icon, color } = entry;
  return <Icon className={`w-4 h-4 ${color[tone]}`} />;
};
