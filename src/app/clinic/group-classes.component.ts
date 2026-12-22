import { Component } from '@angular/core';
import {
  ActionEventArgs, DayService, DragAndDropService, EventSettingsModel, GroupModel, ResizeService,
  ScheduleModule, TimeScaleModel, TimelineViewsService, View, WorkWeekService
} from '@syncfusion/ej2-angular-schedule';
import { applyDefaultBuffers, validateBooking } from './booking-rules';
import { createAppointmentsWithClasses, PRACTITIONERS_AND_STUDIO, WEEK_START } from './clinic-data';
import { Appointment } from './models';

@Component({
  selector: 'app-group-classes',
  standalone: true,
  imports: [ScheduleModule],
  providers: [DayService, WorkWeekService, TimelineViewsService, DragAndDropService, ResizeService],
  templateUrl: './group-classes.component.html',
  styleUrl: './clinic-board.component.css'
})
export class GroupClassesComponent {
  // In a real app this data lives behind your booking API, shared by every user.
  private readonly appointments = createAppointmentsWithClasses();

  selectedDate = new Date(WEEK_START.getFullYear(), WEEK_START.getMonth(), WEEK_START.getDate() + 1);
  currentView: View = 'Day';
  practitioners = PRACTITIONERS_AND_STUDIO;
  group: GroupModel = { resources: ['Practitioners'] };
  timeScale: TimeScaleModel = { enable: true, interval: 60, slotCount: 4 };
  eventSettings: EventSettingsModel = {
    dataSource: this.appointments,
    enableBuffer: true,
    fields: {
      isBlock: 'IsBlock',
      bufferBefore: { name: 'BufferBefore' },
      bufferAfter: { name: 'BufferAfter' }
    }
  };
  alertMessage = '';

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
        applyDefaultBuffers(appointment, this.practitioners.find(p => p.Id === appointment.PractitionerId));
      }
    }

    args.promise = this.validateAll(bookings);
  }

  private async validateAll(bookings: Appointment[]): Promise<boolean> {
    for (const appointment of bookings) {
      const result = validateBooking(appointment, this.appointments, this.practitioners);
      if (!result.isValid) {
        this.alertMessage = result.message ?? 'That booking is not allowed.';
        return false;
      }
    }
    this.alertMessage = '';
    return true;
  }
}
