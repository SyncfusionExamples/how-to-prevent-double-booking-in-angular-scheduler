import { Injectable } from '@angular/core';
import { validateBooking } from './booking-rules';
import { createAppointments, PRACTITIONERS } from './clinic-data';
import { Appointment, BookingResult, Practitioner } from './models';

// In-memory stand-in for your booking API. It sees every booking,
// not only the dates the Scheduler is showing.
// In production, replace validate() with an HTTP call, for example:
//   return firstValueFrom(this.http.post<BookingResult>('/api/bookings/validate', candidate));
@Injectable({ providedIn: 'root' })
export class BookingService {
  readonly practitioners: Practitioner[] = PRACTITIONERS;
  readonly appointments: Appointment[] = createAppointments();

  async validate(candidate: Appointment): Promise<BookingResult> {
    await new Promise(resolve => setTimeout(resolve, 150)); // simulate a network round trip
    return validateBooking(candidate, this.appointments, this.practitioners);
  }
}
