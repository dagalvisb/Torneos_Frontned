import { Routes } from '@angular/router';

export const POSICIONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./list/list.component').then(c => c.ListComponent),
  },
];
