import { TestBed } from '@angular/core/testing';

import { PopUpService } from './pop-up.service';
import { footageModel } from './models/footageModel';

describe('PopUpService', () => {
  let service: PopUpService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PopUpService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('renders database text as text, not HTML', () => {
    const pic = {
      typeId: 1,
      name: 'x"><img src=x onerror=alert(1)>',
      title: '<script>alert(1)</script>',
      info: '<b>bold</b>',
      place: 'Noville',
      country: 'Belgium',
      date: '1945-01-01',
    } as footageModel;

    const el = service.makePicPopup(pic);

    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('b')).toBeNull();
    expect(el.querySelectorAll('img').length).toBe(1);
    expect(el.querySelector('.title')?.textContent).toBe('<script>alert(1)</script>');
    expect(el.querySelector('img')?.getAttribute('src')).toBe(
      `/assets/pictures/${encodeURIComponent(pic.name)}.jpg`,
    );
  });

  it('renders a video for film footage', () => {
    const el = service.makePicPopup({ typeId: 3, name: 'clip', title: 't' } as footageModel);
    expect(el.querySelector('video')).not.toBeNull();
    expect(el.querySelectorAll('source').length).toBe(2);
  });
});
