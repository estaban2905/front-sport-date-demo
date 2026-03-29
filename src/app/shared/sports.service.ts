import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Sport {
  id: number;
  name: string;
  icon: string | null;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class SportsService {
  private http = inject(HttpClient);

  getAll(): Observable<Sport[]> {
    return this.http.get<Sport[]>(`${environment.apiUrl}/sports`);
  }
}
