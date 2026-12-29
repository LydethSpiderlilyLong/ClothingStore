import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  Observable,
  tap,
  map,
  catchError,
  of,
  finalize
} from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenResponse,
  CurrentUserResponse,
  LogoutResponse
} from '../../shared/models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly AUTH_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH}`;

  // Current access token
  readonly accessToken = signal<string | null>(null);

  // Current logged-in user
  readonly currentUser = signal<User | null>(null);

  // Authentication status
  readonly isAuthenticated = computed(
    () => !!this.accessToken() && !!this.currentUser()
  );

  constructor(private http: HttpClient) {}

  // ========================================
  // LOGIN
  // ========================================

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.AUTH_URL}/login`,
      data,
      { withCredentials: true }
    ).pipe(
      tap(response => {
        this.setSession(response.token, response.user);
      })
    );
  }

  // ========================================
  // REGISTER CUSTOMER
  // ========================================

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.AUTH_URL}/register`,
      data
    );
  }

  // ========================================
  // REFRESH ACCESS TOKEN
  // ========================================

  refreshAccessToken(): Observable<RefreshTokenResponse> {
    return this.http.post<RefreshTokenResponse>(
      `${this.AUTH_URL}/refresh`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(response => {
        this.setSession(response.token, response.user);
      })
    );
  }

  // ========================================
  // RESTORE SESSION
  // ========================================

  restoreSession(): Observable<boolean> {
    return this.refreshAccessToken().pipe(
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      })
    );
  }

  // ========================================
  // GET CURRENT USER
  // ========================================

  getMe(): Observable<CurrentUserResponse> {
    return this.http.get<CurrentUserResponse>(
      `${this.AUTH_URL}/me`
    ).pipe(
      tap(response => {
        this.currentUser.set(response.user);
      })
    );
  }

  // ========================================
  // LOGOUT
  // ========================================

  logout(): Observable<LogoutResponse> {
    return this.http.post<LogoutResponse>(
      `${this.AUTH_URL}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      finalize(() => {
        this.clearSession();
      })
    );
  }

  // ========================================
  // SET SESSION
  // ========================================

  private setSession(token: string, user: User): void {
    this.accessToken.set(token);
    this.currentUser.set(user);
  }

  // ========================================
  // CLEAR SESSION
  // ========================================

  clearSession(): void {
    this.accessToken.set(null);
    this.currentUser.set(null);
  }
}
