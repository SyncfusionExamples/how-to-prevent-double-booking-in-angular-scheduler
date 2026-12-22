export interface Appointment {
  Id: number;
  Subject: string;
  StartTime: Date;
  EndTime: Date;
  IsAllDay?: boolean;
  RecurrenceRule?: string;
  RecurrenceID?: number;
  RecurrenceException?: string;

  IsBlock?: boolean;        // lunch, leave, maintenance
  PractitionerId: number;   // resource field
  BufferBefore?: number;    // minutes of prep
  BufferAfter?: number;     // minutes of clean-up
  ServiceType?: string;
}

export interface Practitioner {
  Id: number;
  Name: string;
  Color: string;
  Capacity: number;         // bookings allowed at the same time
  LunchStart?: string;      // 'HH:mm', weekdays
  LunchEnd?: string;
  LeaveDays: string[];      // 'yyyy-MM-dd'
}

export interface BookingResult {
  isValid: boolean;
  message?: string;
}
