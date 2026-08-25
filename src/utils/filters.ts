import { BookingRecord, ScheduleItem, YogaPackage } from '../types';

const includes = (value: string | undefined, query: string) =>
  !!value && value.toLowerCase().includes(query);

export const matchesPackageSearch = (pkg: YogaPackage, query: string): boolean => {
  const q = query.toLowerCase();
  return (
    includes(pkg.title, q) ||
    includes(pkg.description, q) ||
    includes(pkg.location, q) ||
    includes(pkg.nepaliTitle, q) ||
    pkg.highlights.some((h) => includes(h, q))
  );
};

export const filterPackages = (
  packages: YogaPackage[],
  { category, search }: { category?: string; search?: string } = {}
): YogaPackage[] =>
  packages.filter((pkg) => {
    const matchesCategory = !category || category === 'all' || pkg.category === category;
    return matchesCategory && (!search || matchesPackageSearch(pkg, search));
  });

export const matchesBookingSearch = (booking: BookingRecord, query: string): boolean => {
  const q = query.toLowerCase();
  return (
    includes(booking.fullName, q) ||
    includes(booking.email, q) ||
    includes(booking.packageName, q) ||
    includes(booking.bookingRef, q) ||
    includes(booking.country, q)
  );
};

export const filterScheduleByPeriod = (schedule: ScheduleItem[], period?: string): ScheduleItem[] =>
  !period || period === 'All'
    ? schedule
    : schedule.filter((item) => item.period.toLowerCase() === period.toLowerCase());
