export interface Partido {
  id: number;
  equipoLocalId: number;
  equipoVisitanteId: number;
  fecha: Date; // ISO date string
  golesLocal: number;
  golesVisitante: number;
}