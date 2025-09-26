import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse } from '../model/Models';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {environment} from '../../enviroments/Enviroment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Resultado final: /api/v1/auth/login
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, payload).pipe(
      map(res => res),
      catchError(err => {
        const message = err?.error?.message || err?.message || 'Error de autenticación';
        return throwError(() => new Error(message));
      })
    );
  }

  // útil para logout
  logout() {
    localStorage.removeItem('token');
  }
}
