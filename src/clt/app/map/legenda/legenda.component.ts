import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';

import { MarkerService } from '../../_services/marker.service';
import { categoryModel } from '../../_services/models/categoryModel';

@Component({
  selector: 'app-legenda',
  imports: [MatCheckboxModule],
  templateUrl: './legenda.component.html',
  styleUrl: './legenda.component.css',
})
export class LegendaComponent {
  private readonly markerService = inject(MarkerService);

  readonly footage = toSignal(this.markerService.getFootage(), { initialValue: [] });
  readonly mediaTypes = toSignal(this.markerService.getCats(), { initialValue: [] });

  onChange(event: MatCheckboxChange, mediaType: categoryModel): void {
    // TODO: filter the markers on the map by media type.
    mediaType.checked = event.checked;
  }
}
