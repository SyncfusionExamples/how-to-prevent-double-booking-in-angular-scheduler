import { Appointment, BookingResult, Practitioner } from './models';

export interface TimeRange {
  start: Date;
  end: Date;
}

const MINUTE = 60_000;

// The time a booking really occupies: prep + appointment + clean-up.
export function reservedRange(a: Appointment): TimeRange {
  const before = Math.max(0, a.BufferBefore ?? 0);
  const after = Math.max(0, a.BufferAfter ?? 0);
  return {
    start: new Date(new Date(a.StartTime).getTime() - before * MINUTE),
    end: new Date(new Date(a.EndTime).getTime() + after * MINUTE)
  };
}

export function overlaps(x: TimeRange, y: TimeRange): boolean {
  return x.start < y.end && x.end > y.start;
}

function atTime(day: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
}

function isoDate(day: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

const time = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// Mirrors the block events shown in the Scheduler: weekday lunch and leave days.
export function checkAvailability(p: Practitioner, range: TimeRange): BookingResult {
  const day = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate());
  for (; day < range.end; day.setDate(day.getDate() + 1)) {
    if (p.LeaveDays.includes(isoDate(day))) {
      const label = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
      return { isValid: false, message: `${p.Name} is on leave on ${label}.` };
    }

    const weekend = day.getDay() === 0 || day.getDay() === 6;
    if (weekend || !p.LunchStart || !p.LunchEnd) {
      continue;
    }

    const lunch = { start: atTime(day, p.LunchStart), end: atTime(day, p.LunchEnd) };
    if (overlaps(range, lunch)) {
      return {
        isValid: false,
        message: `That booking, including prep and clean-up, runs into ${p.Name}'s lunch break ` +
                 `(${p.LunchStart}–${p.LunchEnd}).`
      };
    }
  }
  return { isValid: true };
}

// Default buffers per service type, in minutes.
export const DEFAULT_BUFFERS: Record<string, { before: number; after: number }> = {
  'New assessment': { before: 15, after: 10 },
  'Follow-up': { before: 0, after: 10 },
  'Dry needling': { before: 5, after: 15 },
  'Group class': { before: 0, after: 0 }
};

// Gives a new booking the buffers of its service type when none were set.
export function applyDefaultBuffers(a: Appointment, practitioner?: Practitioner): void {
  if ((a.BufferBefore ?? 0) > 0 || (a.BufferAfter ?? 0) > 0) {
    return;
  }
  const serviceType = a.ServiceType ?? ((practitioner?.Capacity ?? 1) > 1 ? 'Group class' : 'Follow-up');
  const buffers = DEFAULT_BUFFERS[serviceType];
  if (buffers) {
    a.ServiceType = serviceType;
    a.BufferBefore = buffers.before;
    a.BufferAfter = buffers.after;
  }
}

// The whole server-side rule set: availability, then clashes against capacity.
export function validateBooking(
  candidate: Appointment,
  appointments: Appointment[],
  practitioners: Practitioner[]
): BookingResult {
  const practitioner = practitioners.find(p => p.Id === candidate.PractitionerId);
  if (!practitioner) {
    return { isValid: false, message: 'Choose a practitioner for this booking.' };
  }

  // Rule 2: prep and clean-up count as busy time.
  const reserved = reservedRange(candidate);

  // Rule 3: lunch breaks and leave.
  const availability = checkAvailability(practitioner, reserved);
  if (!availability.isValid) {
    return availability;
  }

  // Rule 1: other bookings for the same practitioner, on any date.
  // Skip the booking's own record when it's being moved (new bookings may not have an Id yet).
  const isSelf = (a: Appointment) => a === candidate || (candidate.Id != null && a.Id === candidate.Id);
  const clashes = appointments
    .filter(a => !a.IsBlock && !isSelf(a) && a.PractitionerId === candidate.PractitionerId)
    .filter(a => overlaps(reservedRange(a), reserved))
    .sort((a, b) => +new Date(a.StartTime) - +new Date(b.StartTime));

  if (clashes.length >= practitioner.Capacity) {
    const first = clashes[0];
    return {
      isValid: false,
      message: practitioner.Capacity === 1
        ? `${practitioner.Name} is busy with "${first.Subject}" ` +
          `(${time(new Date(first.StartTime))}–${time(new Date(first.EndTime))}), including prep and clean-up time.`
        : `${practitioner.Name} is full at that time: ${clashes.length} of ${practitioner.Capacity} places are taken.`
    };
  }

  return { isValid: true };
}
