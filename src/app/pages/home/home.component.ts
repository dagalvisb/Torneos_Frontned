import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Equipos } from '../../interfaces/equipos.interface';
import { Subscription } from 'rxjs';
import { EquiposService } from '../../services/equipos.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  
  searchQuery: string = '';
  equipos: Equipos[] = [];
  filteredEquipos: Equipos[] = [];
  loading: boolean = false;
  errors: string | null = null;
  private subscription: Subscription = new Subscription();
  constructor(private EquiposService: EquiposService) {}
  
  ngOnInit(): void {
      // Lógica de inicialización si es necesario
      // Suscribirse a los observables del servicio
    this.subscription.add(
      this.EquiposService.equipos$.subscribe(equipos => {
        this.equipos = equipos;
        this.filteredEquipos = equipos;
      })
    );
    // Suscribirse al estado de carga y errores
    this.subscription.add(
      this.EquiposService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );
  
    this.subscription.add(
      this.EquiposService.error$.subscribe(error => {
        this.errors = error;
      })
    );
  }

  ngOnDestroy(): void {
    // Lógica de limpieza si es necesario
    this.subscription.unsubscribe();
  }
}
