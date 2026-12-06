import { AfterViewInit, Component, OnDestroy, inject } from '@angular/core';
import * as L from 'leaflet';

import { MarkerService } from '../_services/marker.service';
import { LegendaComponent } from './legenda/legenda.component';
import { FooterComponent } from './footer/footer.component';

@Component({
  selector: 'app-map',
  imports: [LegendaComponent, FooterComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.css',
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private readonly markerService = inject(MarkerService);
  private map?: L.Map;

  ngAfterViewInit(): void {
    this.initMap();
    if (this.map) {
      this.markerService.makeMarkers(this.map);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private initMap(): void {
    this.map = L.map('map').setView([50.1, 6], 6);
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
      },
    ).addTo(this.map);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(this.map);
  }
}
