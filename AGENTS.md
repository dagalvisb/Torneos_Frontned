# AGENTS.md - Instrucciones para asistentes AI

## Proyecto
Frontend Angular 20 con SSR. Aplicación de gestión de torneos deportivos (equipos, jugadores, partidos).

## Stack
- **Framework:** Angular ^20.2.0
- **SSR:** @angular/ssr ^20.2.0
- **UI:** Bootstrap 5.3.8
- **Forms:** ReactiveFormsModule
- **HTTP:** HttpClientModule
- **Lenguaje:** TypeScript ~5.9.2
- **Tests:** Jasmine + Karma

## Comandos
```bash
npm start          # ng serve
npm run build      # ng build (producción)
npm run watch      # ng build --watch --configuration development
npm test           # ng test (Karma + Jasmine)
```

## Convenciones de código
- No agregar comentarios en el código
- Usar barril (index.ts) para exportar componentes de cada feature
- Lazy loading standalone components con loadComponent
- Preferir ReactiveFormsModule sobre Template-Driven Forms
- Usar señales (signals) para estado reactivo cuando sea posible
- Servicios con providedIn: 'root' para inyección
- Seguir nomenclatura: `feature-tipo.component.ts` (ej: `form-equipo.component.ts`)

## Estructura
```
src/
├── app/
│   ├── core/               # Servicios, guards, interceptors
│   ├── features/           # Módulos lazy (equipos, jugadores, partidos)
│   │   └── {feature}/
│   │       ├── form/       # Formulario de creación/edición
│   │       ├── list/       # Listado
│   │       ├── detail/     # Detalle
│   │       └── routes.ts   # Configuración de rutas hijas
│   ├── pages/              # Páginas estáticas (home, not-found)
│   ├── shared/             # Componentes, pipes, directivas reutilizables
│   └── services/           # API service
├── assets/
└── styles.css
```

## Notas importantes
- `tsconfig.app.json` excluye `*.server.ts` y `server.ts` (SSR)
- `tsconfig.spec.json` excluye `*.server.ts` y `server.ts`
- Root tsconfig usa `"module": "preserve"` y `"target": "ES2022"`
- No agregar RouterLink en imports si no se usa en el template
