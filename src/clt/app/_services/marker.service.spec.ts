import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MarkerService } from './marker.service';

describe('MarkerService', () => {
  let service: MarkerService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MarkerService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('unwraps the categories from the API response', () => {
    let cats: unknown;
    service.getCats().subscribe((c) => (cats = c));
    http.expectOne('/api/c').flush({ cats: [{ id: 1, type: 'Allied Photos' }] });
    expect(cats).toEqual([{ id: 1, type: 'Allied Photos' }]);
  });

  it('returns an empty list when the API fails', () => {
    let cats: unknown;
    service.getCats().subscribe((c) => (cats = c));
    http.expectOne('/api/c').flush('down', { status: 500, statusText: 'Server Error' });
    expect(cats).toEqual([]);
  });

  it('requests the footage only once', () => {
    service.getFootage().subscribe();
    service.getFootage().subscribe();
    http.expectOne('/api/m').flush({ data: [] });
  });
});
