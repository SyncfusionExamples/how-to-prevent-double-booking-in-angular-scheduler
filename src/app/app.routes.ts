import { Routes } from '@angular/router';
import { ClinicBoardComponent } from './clinic/clinic-board.component';
import { GroupClassesComponent } from './clinic/group-classes.component';

export const routes: Routes = [
  { path: 'clinic', component: ClinicBoardComponent },
  { path: 'clinic-with-classes', component: GroupClassesComponent },
  { path: '', pathMatch: 'full', redirectTo: 'clinic' }
];
