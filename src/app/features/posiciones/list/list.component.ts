import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { PosicionEquipo } from '../../../interfaces/posiciones.interface';
import { PosicionesService } from '../../../services/posiciones.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
})
export class ListComponent implements OnInit, OnDestroy {
  private posicionesService = inject(PosicionesService);

  posiciones: PosicionEquipo[] = [];
  loading = false;
  private sub = new Subscription();

  ngOnInit(): void {
    this.sub.add(
      this.posicionesService.posiciones$.subscribe(data => {
        this.posiciones = data;
      })
    );

    this.sub.add(
      this.posicionesService.loading$.subscribe(l => {
        this.loading = l;
      })
    );
  }

  getMedal(index: number): string {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return '';
  }

  getPosicionClass(index: number): string {
    if (index === 0) return 'pos-1';
    if (index === 1) return 'pos-2';
    if (index === 2) return 'pos-3';
    return '';
  }

  onRefresh(): void {
    this.posicionesService.refresh();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
