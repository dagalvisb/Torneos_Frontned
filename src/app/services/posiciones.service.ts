import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PosicionEquipo } from '../interfaces/posiciones.interface';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class PosicionesService {
  private apiService = inject(ApiService);

  private posicionesSubject = new BehaviorSubject<PosicionEquipo[]>([]);
  public posiciones$ = this.posicionesSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor() {
    this.cargarPosiciones();
  }

  cargarPosiciones(): void {
    this.loadingSubject.next(true);

    this.apiService.getPosiciones().subscribe({
      next: (data) => {
        this.posicionesSubject.next(data);
        this.loadingSubject.next(false);
      },
      error: () => {
        this.loadingSubject.next(false);
      },
    });
  }

  refresh(): void {
    this.cargarPosiciones();
  }
}
