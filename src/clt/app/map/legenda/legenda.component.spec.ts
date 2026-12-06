import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LegendaComponent } from './legenda.component';

describe('LegendaComponent', () => {
  let fixture: ComponentFixture<LegendaComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegendaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LegendaComponent);
  });

  it('shows the media types and the footage count', async () => {
    http.expectOne('/api/m').flush({ data: [{ id: 1 }, { id: 2 }] });
    http.expectOne('/api/c').flush({ cats: [{ id: 1, type: 'Allied Photos' }] });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Total Footage: 2');
    expect(el.querySelectorAll('mat-checkbox').length).toBe(1);
    expect(el.textContent).toContain('Allied Photos');
  });
});
