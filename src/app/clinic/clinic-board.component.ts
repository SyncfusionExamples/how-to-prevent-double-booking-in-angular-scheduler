import { Component, inject } from '@angular/core';
import {
  ActionEventArgs, DragAndDropService, EventSettingsModel, GroupModel, MonthService,
  PopupOpenEventArgs, ResizeService, ScheduleModule, TimeScaleModel, TimelineViewsService,
  View, WorkWeekService
} from '@syncfusion/ej2-angular-schedule';
import { applyDefaultBuffers } from './booking-rules';
import { BookingService } from './booking.service';
import { WEEK_START } from './clinic-data';
import { Appointment } from './models';

@Component({
  selector: 'app-clinic-board',
  standalone: true,
  imports: [ScheduleModule],
  providers: [WorkWeekService, TimelineViewsService, MonthService, DragAndDropService, ResizeService],
  templateUrl: './clinic-board.component.html',
  styleUrl: './clinic-board.component.css'
})
export class ClinicBoardComponent {
  private readonly booking = inject(BookingService);

  selectedDate = WEEK_START;
  currentView: View = 'WorkWeek';
  practitioners = this.booking.practitioners;
  group: GroupModel = { resources: ['Practitioners'] };
  timeScale: TimeScaleModel = { enable: true, interval: 60, slotCount: 4 };
  eventSettings: EventSettingsModel = {
    dataSource: this.booking.appointments,
    enableBuffer: true,
    bufferTemplate:
      '<span class="buffer-label">' +
      '${if(bufferType === "before")}Prep · ${data.BufferBefore}${else}Clean-up · ${data.BufferAfter}${/if} min' +
      '</span>',
    fields: {
      isBlock: 'IsBlock',
      bufferBefore: { name: 'BufferBefore' },
      bufferAfter: { name: 'BufferAfter' }
    }
  };
  alertMessage = '';

  // Rule 4: validate every create, drag, resize and edit against the booking service.
  onActionBegin(args: ActionEventArgs): void {
    if (args.requestType !== 'eventCreate' && args.requestType !== 'eventChange') {
      return;
    }

    const records = (args.requestType === 'eventCreate' ? args.addedRecords : args.changedRecords) as Appointment[];
    const bookings = (records ?? []).filter(r => !r.IsBlock);
    if (bookings.length === 0) {
      return;
    }

    if (args.requestType === 'eventCreate') {
      for (const appointment of bookings) {
        const practitioner = this.practitioners.find(p => p.Id === appointment.PractitionerId);
        applyDefaultBuffers(appointment, practitioner);
      }
    }

    // The Scheduler waits for this promise: true saves the change, false discards it.
    args.promise = this.validateAll(bookings);
  }

  private async validateAll(bookings: Appointment[]): Promise<boolean> {
    try {
      for (const appointment of bookings) {
        const result = await this.booking.validate(appointment);
        if (!result.isValid) {
          this.alertMessage = result.message ?? 'That booking clashes with another one.';
          return false;
        }
      }
      this.alertMessage = '';
      return true;
    } catch {
      // Fail closed: if the check can't run, don't save.
      this.alertMessage = 'We couldn\'t check availability. Please try again.';
      return false;
    }
  }

  // Rule 1: replace the built-in overlap alert with a message that names the clash.
  onPopupOpen(args: PopupOpenEventArgs): void {
    if (args.type === 'OverlapAlert' && args.overlapEvents?.length) {
      args.cancel = true;
      const time = (d: Date) => new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      const clashes = (args.overlapEvents as Appointment[])
        .map(a => `${a.Subject} (${time(a.StartTime)}–${time(a.EndTime)})`)
        .join(', ');
      this.alertMessage = `That time clashes with ${clashes}. Pick another slot.`;
    }
  }
}
