import { Appointment, Practitioner } from './models';

// Monday of the sample week.
export const WEEK_START = new Date(2027, 0, 11);
export const STUDIO_ID = 4;

export const PRACTITIONERS: Practitioner[] = [
  { Id: 1, Name: 'Dr. Asha Rao', Color: '#3b82f6', Capacity: 1, LunchStart: '12:30', LunchEnd: '13:15', LeaveDays: [] },
  { Id: 2, Name: 'Dr. Ben Carter', Color: '#10b981', Capacity: 1, LunchStart: '13:00', LunchEnd: '13:45', LeaveDays: ['2027-01-13'] },
  { Id: 3, Name: 'Dr. Mei Lin', Color: '#f59e0b', Capacity: 1, LunchStart: '12:00', LunchEnd: '12:45', LeaveDays: [] }
];

// Used by the group-class page: practitioners plus a studio with 6 places.
export const PRACTITIONERS_AND_STUDIO: Practitioner[] = [
  ...PRACTITIONERS,
  { Id: STUDIO_ID, Name: 'Rehab studio (6 places)', Color: '#8b5cf6', Capacity: 6, LeaveDays: [] }
];

function at(dayOffset: number, hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(WEEK_START.getFullYear(), WEEK_START.getMonth(), WEEK_START.getDate() + dayOffset, h, m);
}

export function createAppointments(): Appointment[] {
  let id = 1;
  const booking = (practitionerId: number, day: number, start: string, minutes: number,
                   subject: string, serviceType: string, before: number, after: number): Appointment => {
    const startTime = at(day, start);
    return {
      Id: id++, Subject: subject, ServiceType: serviceType, PractitionerId: practitionerId,
      StartTime: startTime, EndTime: new Date(startTime.getTime() + minutes * 60_000),
      BufferBefore: before, BufferAfter: after
    };
  };

  const list: Appointment[] = [
    booking(1, 0, '09:00', 60, 'New assessment – J. Patel', 'New assessment', 15, 10),
    booking(1, 0, '10:30', 30, 'Follow-up – L. Gomez', 'Follow-up', 0, 10),
    booking(1, 1, '14:00', 45, 'Dry needling – S. Okafor', 'Dry needling', 5, 15),
    booking(2, 0, '09:30', 30, 'Follow-up – R. Singh', 'Follow-up', 0, 10),
    booking(2, 1, '11:00', 60, 'New assessment – A. Novak', 'New assessment', 15, 10),
    booking(3, 0, '14:00', 60, 'New assessment – T. Nguyen', 'New assessment', 15, 10),
    booking(3, 3, '10:00', 45, 'Dry needling – M. Rossi', 'Dry needling', 5, 15)
  ];

  // Blocked time, generated from the same practitioner settings the validator uses.
  for (const p of PRACTITIONERS) {
    if (p.LunchStart && p.LunchEnd) {
      list.push({
        Id: id++, Subject: 'Lunch break', PractitionerId: p.Id,
        StartTime: at(0, p.LunchStart), EndTime: at(0, p.LunchEnd),
        RecurrenceRule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;INTERVAL=1',
        IsBlock: true
      });
    }
    for (const leaveDay of p.LeaveDays) {
      const [y, mo, d] = leaveDay.split('-').map(Number);
      const start = new Date(y, mo - 1, d);
      list.push({
        Id: id++, Subject: 'On leave', PractitionerId: p.Id,
        StartTime: start, EndTime: new Date(y, mo - 1, d + 1),
        IsAllDay: true, IsBlock: true
      });
    }
  }

  return list;
}

// Group-class page: the same data plus five people already booked into Tuesday's 17:00 class.
export function createAppointmentsWithClasses(): Appointment[] {
  const list = createAppointments();
  let id = Math.max(...list.map(a => a.Id)) + 1;
  for (const name of ['Priya', 'Daniel', 'Grace', 'Omar', 'Hana']) {
    list.push({
      Id: id++, Subject: `Back-care class – ${name}`, ServiceType: 'Group class',
      PractitionerId: STUDIO_ID, StartTime: at(1, '17:00'), EndTime: at(1, '18:00')
    });
  }
  return list;
}
