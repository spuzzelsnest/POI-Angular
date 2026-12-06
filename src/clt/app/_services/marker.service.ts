import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import * as L from 'leaflet';
import { MarkerClusterGroup } from 'leaflet.markercluster';

import { environment } from '../../environments/environment';
import { categoryModel } from './models/categoryModel';
import { footageModel } from './models/footageModel';
import { PopUpService } from './pop-up.service';

const endpoint = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class MarkerService {
  private readonly http = inject(HttpClient);
  private readonly popupService = inject(PopUpService);

  // One request for the footage, shared by the map and the legend.
  private readonly footage$ = this.http
    .get<{ data: footageModel[] }>(`${endpoint}/m`)
    .pipe(
      map((res) => res.data ?? []),
      catchError(this.handleError<footageModel[]>('Failed to get Footage', [])),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

  getCats(): Observable<categoryModel[]> {
    return this.http.get<{ cats: categoryModel[] }>(`${endpoint}/c`).pipe(
      map((res) => res.cats ?? []),
      catchError(this.handleError<categoryModel[]>('Failed to get Categories', [])),
    );
  }

  getFootage(): Observable<footageModel[]> {
    return this.footage$;
  }

  makeMarkers(map: L.Map): void {
    const markers = new MarkerClusterGroup({
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      removeOutsideVisibleBounds: true,
      disableClusteringAtZoom: 18,
      maxClusterRadius: 5,
      spiderLegPolylineOptions: {
        weight: 1.5,
        color: '#222',
        opacity: 0.5,
      },
    });

    this.getFootage().subscribe((footage) => {
      for (const m of footage) {
        const marker = L.marker([Number(m.lat), Number(m.lng)], {
          icon: L.icon({
            iconUrl: `assets/icons/marker${Number(m.typeId)}.png`,
            iconSize: [25, 37],
          }),
        });
        marker.bindPopup(() => this.popupService.makePicPopup(m));
        markers.addLayer(marker);
      }
    });
    // leaflet.markercluster 2 ships Leaflet 2 typings; at runtime it works with
    // Leaflet 1.9, but its class does not type-check as a Leaflet 1.9 Layer.
    map.addLayer(markers as unknown as L.Layer);
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: unknown): Observable<T> => {
      console.error(`${operation}:`, error);
      return of(result as T);
    };
  }
}
