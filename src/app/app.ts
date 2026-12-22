import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="app-nav">
      <a routerLink="/clinic">Clinic board</a>
      <a routerLink="/clinic-with-classes">With group classes</a>
    </nav>
    <router-outlet />
  `,
  styles: [`.app-nav { display: flex; gap: 16px; margin-bottom: 12px; }`]
})
export class App {}
