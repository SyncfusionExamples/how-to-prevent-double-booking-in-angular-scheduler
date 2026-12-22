# Clinic booking sample: Prevent double booking in the Angular Scheduler

Companion sample for "Prevent Double Booking in the Angular Scheduler". Tested with Angular 22.3 and `@syncfusion/ej2-angular-schedule` 35.2.15.

## Files

| Path | Purpose |
|---|---|
| `src/app/clinic/models.ts` | `Appointment`, `Practitioner`, `BookingResult` |
| `src/app/clinic/clinic-data.ts` | Practitioners, a week of bookings, generated lunch/leave blocks, studio class bookings |
| `src/app/clinic/booking-rules.ts` | Reserved range (buffers), availability, default buffers, `validateBooking` |
| `src/app/clinic/booking.service.ts` | In-memory stand-in for your booking API |
| `src/app/clinic/clinic-board.component.*` | `/clinic`: Rules 1–4 |
| `src/app/clinic/group-classes.component.*` | `/clinic-with-classes`: capacity per resource |
| `src/app/app.ts`, `app.routes.ts`, `app.config.ts` | App shell and routes |
| `src/styles.css` | Tailwind 3 theme import |

## Run it

```bash
ng new clinic-booking --style=css --ssr=false
cd clinic-booking
npm install @syncfusion/ej2-angular-schedule @syncfusion/ej2-tailwind3-theme
# copy this sample's src/ over the generated src/
ng serve
```

Register your Syncfusion license key (for example with `registerLicense()` from `@syncfusion/ej2-base` in `main.ts`) to remove the trial banner.

## Things to try

- Drag "Follow-up – L. Gomez" onto "New assessment – J. Patel" (Rule 1).
- Book Dr. Asha Rao on Monday at 10:05. Refused: the 9:00 assessment's clean-up runs to 10:10 (Rule 2). Try the same in Month view: the validator refuses it instead.
- Book Dr. Asha Rao on Monday 12:00–12:30. Refused: the default 10-minute clean-up runs into lunch (Rule 3).
- Book Dr. Asha Rao on Monday 18 January at 9:00, go back a week, and book her again at 9:15 on the 18th from code or another tab (Rule 4).
- On `/clinic-with-classes`, add a 6th and a 7th booking to Tuesday's 17:00 class (capacity).
