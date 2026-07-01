export const API_CONFIG = {
  baseUrl: 'https://localhost:7248/api',
  endpoints: {
    
    partidos: '/Partido',
    equipos: '/Equipo',
    jugadores: '/Jugador',
    posiciones: '/Posicion'
     
  },
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};