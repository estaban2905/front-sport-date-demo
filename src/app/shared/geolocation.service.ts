import { Injectable } from '@angular/core';
import { from, Observable, switchMap } from 'rxjs';

export interface LocationResult {
  lat: number;
  lng: number;
  city: string;
}

@Injectable({ providedIn: 'root' })
export class GeolocationService {

  /** Pide permiso al browser, obtiene coordenadas y reverse-geocodifica la ciudad. */
  getCurrentLocation(): Observable<LocationResult> {
    return from(this.getBrowserCoords()).pipe(
      switchMap(({ lat, lng }) =>
        from(this.reverseGeocode(lat, lng)).pipe(
          switchMap(async (city) => ({ lat, lng, city })),
        ),
      ),
    );
  }

  private getBrowserCoords(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalización no disponible en este navegador'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            reject(new Error('Permiso de ubicación denegado. Actívalo en tu navegador'));
          } else {
            reject(new Error('No se pudo obtener la ubicación'));
          }
        },
        { timeout: 10000 },
      );
    });
  }

  private async reverseGeocode(lat: number, lng: number): Promise<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'es' } });
    if (!res.ok) throw new Error('Error al obtener el nombre de la ciudad');
    const data = await res.json();
    const addr = data.address ?? {};
    return addr.city ?? addr.town ?? addr.village ?? addr.county ?? '';
  }
}
