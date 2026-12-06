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
    this.map = L.map('map', { maxZoom: 18 }).setView([50.1, 6], 6);

    // Esri satellite imagery with Esri place names: free, no API key.
    const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services';
    const satellite = L.tileLayer(`${esri}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, {
      attribution:
        'Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    });
    const labels = L.tileLayer(
      `${esri}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
      {
        attribution: 'Labels &copy; Esri',
      },
    );
    const satelliteWithLabels = L.layerGroup([satellite, labels]);

    // Sharper when zoomed in close.
    const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    satelliteWithLabels.addTo(this.map);
    L.control
      .layers({ Satellite: satelliteWithLabels, 'Street map': streets }, undefined, {
        position: 'bottomright',
      })
      .addTo(this.map);
  }
}
