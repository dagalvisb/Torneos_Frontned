import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { ListComponent } from './list.component';
import { PartidosService } from '../../../services/partidos.service';
import { Partidos } from '../../../interfaces/partidos.interface';

describe('ListComponent', () => {
  let component: ListComponent;
  let fixture: ComponentFixture<ListComponent>;
  let partidosServiceSpy: jasmine.SpyObj<PartidosService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let activatedRouteSpy: jasmine.SpyObj<ActivatedRoute>;
  let httpClientSpy: jasmine.SpyObj<HttpClient>;

  const mockPartidos: Partidos[] = [
    {
      id: 1,
      fecha: new Date('2024-01-15'),
      equipoLocalId: 1,
      equipoVisitanteId: 2,
      golesLocal: 3,
      golesVisitante: 1
    },
    {
      id: 2,
      fecha: new Date('2024-01-20'),
      equipoLocalId: 3,
      equipoVisitanteId: 4,
      golesLocal: 2,
      golesVisitante: 2
    },
    {
      id: 3,
      fecha: new Date('2024-01-25'),
      equipoLocalId: 1,
      equipoVisitanteId: 4,
      golesLocal: 1,
      golesVisitante: 0
    }
  ];

  beforeEach(async () => {
    const partidosServiceSpyObj = jasmine.createSpyObj('PartidosService', [
      'getPartidos',
      'getEquipoNombre',
      'deletePartido',
      'searchPartidos',
      'refreshPartidos',
      'clearError'
    ], {
      partidos$: of(mockPartidos),
      loading$: of(false),
      error$: of(null)
    });

    const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);
    const activatedRouteSpyObj = jasmine.createSpyObj('ActivatedRoute', [], {
      snapshot: { paramMap: { get: () => null } }
    });
    const httpClientSpyObj = jasmine.createSpyObj('HttpClient', ['get', 'post', 'put', 'delete']);

    await TestBed.configureTestingModule({
      imports: [ListComponent],
      providers: [
        { provide: PartidosService, useValue: partidosServiceSpyObj },
        { provide: Router, useValue: routerSpyObj },
        { provide: ActivatedRoute, useValue: activatedRouteSpyObj },
        { provide: HttpClient, useValue: httpClientSpyObj }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListComponent);
    component = fixture.componentInstance;
    partidosServiceSpy = TestBed.inject(PartidosService) as jasmine.SpyObj<PartidosService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    activatedRouteSpy = TestBed.inject(ActivatedRoute) as jasmine.SpyObj<ActivatedRoute>;
    httpClientSpy = TestBed.inject(HttpClient) as jasmine.SpyObj<HttpClient>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load partidos on initialization', () => {
      // Arrange
      const mockPartidos$ = of(mockPartidos);
      const mockLoading$ = of(false);
      const mockError$ = of(null);
      
      partidosServiceSpy.partidos$ = mockPartidos$;
      partidosServiceSpy.loading$ = mockLoading$;
      partidosServiceSpy.error$ = mockError$;
      spyOn(component as any, 'cargarNombresEquipos');

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.partidos).toEqual(mockPartidos);
      expect(component.filteredPartidos).toEqual(mockPartidos);
      expect(component.loading).toBeFalse();
      expect(component.errors).toBeNull();
      expect((component as any).cargarNombresEquipos).toHaveBeenCalledWith(mockPartidos);
    });

    it('should handle loading state', () => {
      // Arrange
      const mockLoading$ = of(true);
      partidosServiceSpy.loading$ = mockLoading$;

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.loading).toBeTrue();
    });

    it('should handle error state', () => {
      // Arrange
      const errorMessage = 'Error loading partidos';
      const mockError$ = of(errorMessage);
      partidosServiceSpy.error$ = mockError$;

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.errors).toBe(errorMessage);
    });
  });

  describe('cargarNombresEquipos', () => {
    it('should load team names for all unique team IDs', () => {
      // Arrange
      const getEquipoNombreSpy = partidosServiceSpy.getEquipoNombre.and.returnValue(of('Test Team'));

      // Act
      (component as any).cargarNombresEquipos(mockPartidos);

      // Assert
      expect(getEquipoNombreSpy).toHaveBeenCalledTimes(4); // 4 unique team IDs
      expect(getEquipoNombreSpy).toHaveBeenCalledWith(1);
      expect(getEquipoNombreSpy).toHaveBeenCalledWith(2);
      expect(getEquipoNombreSpy).toHaveBeenCalledWith(3);
      expect(getEquipoNombreSpy).toHaveBeenCalledWith(4);
    });

    it('should not call service for already loaded team names', () => {
      // Arrange
      component.equiposNombres.set(1, 'Already Loaded Team');
      const getEquipoNombreSpy = partidosServiceSpy.getEquipoNombre.and.returnValue(of('Test Team'));

      // Act
      (component as any).cargarNombresEquipos(mockPartidos);

      // Assert
      expect(getEquipoNombreSpy).toHaveBeenCalledTimes(3); // Only 3 new IDs
      expect(getEquipoNombreSpy).not.toHaveBeenCalledWith(1);
    });

    it('should handle errors when loading team names', () => {
      // Arrange
      const error = new Error('Team not found');
      partidosServiceSpy.getEquipoNombre.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      (component as any).cargarNombresEquipos([mockPartidos[0]]);

      // Assert
      expect(consoleSpy).toHaveBeenCalled();
    });
  });

  describe('getNombreLocal and getNombreVisitante', () => {
    beforeEach(() => {
      component.equiposNombres.set(1, 'Real Madrid');
      component.equiposNombres.set(2, 'Barcelona');
    });

    it('should return team name for local team', () => {
      // Act & Assert
      expect(component.getNombreLocal(1)).toBe('Real Madrid');
      expect(component.getNombreLocal(2)).toBe('Barcelona');
    });

    it('should return team name for visitante team', () => {
      // Act & Assert
      expect(component.getNombreVisitante(1)).toBe('Real Madrid');
      expect(component.getNombreVisitante(2)).toBe('Barcelona');
    });

    it('should return "Cargando..." for unknown team ID', () => {
      // Act & Assert
      expect(component.getNombreLocal(999)).toBe('Cargando...');
      expect(component.getNombreVisitante(999)).toBe('Cargando...');
    });
  });

  describe('onSearch', () => {
    beforeEach(() => {
      component.partidos = mockPartidos;
      component.filteredPartidos = mockPartidos;
    });

    it('should filter partidos when search query is provided', () => {
      // Arrange
      const searchResults = [mockPartidos[0]];
      partidosServiceSpy.searchPartidos.and.returnValue(searchResults);
      component.searchQuery = '1';

      // Act
      component.onSearch();

      // Assert
      expect(partidosServiceSpy.searchPartidos).toHaveBeenCalledWith('1');
      expect(component.filteredPartidos).toEqual(searchResults);
    });

    it('should show all partidos when search query is empty', () => {
      // Arrange
      component.searchQuery = '';

      // Act
      component.onSearch();

      // Assert
      expect(component.filteredPartidos).toEqual(mockPartidos);
      expect(partidosServiceSpy.searchPartidos).not.toHaveBeenCalled();
    });

    it('should show all partidos when search query is only whitespace', () => {
      // Arrange
      component.searchQuery = '   ';

      // Act
      component.onSearch();

      // Assert
      expect(component.filteredPartidos).toEqual(mockPartidos);
      expect(partidosServiceSpy.searchPartidos).not.toHaveBeenCalled();
    });
  });

  describe('onClearSearch', () => {
    it('should clear search query and reset filtered partidos', () => {
      // Arrange
      component.searchQuery = 'test query';
      component.filteredPartidos = [mockPartidos[0]];

      // Act
      component.onClearSearch();

      // Assert
      expect(component.searchQuery).toBe('');
      expect(component.filteredPartidos).toEqual(component.partidos);
    });
  });

  describe('onDeletePartido', () => {
    it('should call deletePartido service method', () => {
      // Arrange
      const partidoId = 1;
      partidosServiceSpy.deletePartido.and.returnValue(of(true));
      spyOn(window, 'alert');

      // Act
      component.onDeletePartido(partidoId);

      // Assert
      expect(partidosServiceSpy.deletePartido).toHaveBeenCalledWith(partidoId);
    });

    it('should show success alert on successful deletion', () => {
      // Arrange
      const partidoId = 1;
      partidosServiceSpy.deletePartido.and.returnValue(of(true));
      const alertSpy = spyOn(window, 'alert');

      // Act
      component.onDeletePartido(partidoId);

      // Assert
      expect(alertSpy).toHaveBeenCalledWith('Partido eliminado correctamente.');
    });

    it('should handle error on deletion failure', () => {
      // Arrange
      const partidoId = 1;
      const error = new Error('Delete failed');
      partidosServiceSpy.deletePartido.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      component.onDeletePartido(partidoId);

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith('Error al eliminar el partido: Delete failed');
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from all subscriptions', () => {
      // Arrange
      component.ngOnInit(); // Ensure subscription is created
      const unsubscribeSpy = spyOn((component as any).subscription, 'unsubscribe');

      // Act
      component.ngOnDestroy();

      // Assert
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Component State Management', () => {
    it('should initialize with empty arrays and default values', () => {
      // Arrange & Act
      const newComponent = new ListComponent(partidosServiceSpy);
      
      // Assert
      expect(newComponent.partidos).toEqual([]);
      expect(newComponent.filteredPartidos).toEqual([]);
      expect(newComponent.searchQuery).toBe('');
      expect(newComponent.loading).toBeFalse();
      expect(newComponent.errors).toBeNull();
      expect(newComponent.equiposNombres instanceof Map).toBeTrue();
    });

    it('should handle empty partidos array', () => {
      // Arrange
      partidosServiceSpy.partidos$ = of([]);
      spyOn(component as any, 'cargarNombresEquipos');

      // Act
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.partidos).toEqual([]);
      expect(component.filteredPartidos).toEqual([]);
      expect((component as any).cargarNombresEquipos).toHaveBeenCalledWith([]);
    });
  });

  describe('Error Handling', () => {
    it('should handle multiple errors gracefully', () => {
      // Arrange
      const error1 = 'First error';
      const error2 = 'Second error';
      partidosServiceSpy.error$ = of(error1);
      
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.errors).toBe(error1);

      // Act
      partidosServiceSpy.error$ = of(error2);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(component.errors).toBe(error2);
    });
  });
});