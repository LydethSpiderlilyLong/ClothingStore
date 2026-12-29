
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';
import {
  StaffListResponse,
  StaffDetailResponse,
  StaffResponse,
  CreateStaffRequest,
  UpdateStaffRequest,
  UpdateStaffStatusRequest
} from '../../shared/models/staff.model';

@Injectable({
  providedIn: 'root'
})
export class StaffService {

  private readonly STAFF_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.STAFF}`;

  constructor(private http: HttpClient) {}

  getAllStaff(): Observable<StaffListResponse> {
    return this.http.get<StaffListResponse>(this.STAFF_URL);
  }

  getStaffById(userId: number): Observable<StaffDetailResponse> {
    return this.http.get<StaffDetailResponse>(
      `${this.STAFF_URL}/${userId}`
    );
  }

  createStaff(data: CreateStaffRequest): Observable<StaffResponse> {
    return this.http.post<StaffResponse>(
      this.STAFF_URL,
      data
    );
  }

  updateStaff(
    userId: number,
    data: UpdateStaffRequest
  ): Observable<StaffResponse> {
    return this.http.put<StaffResponse>(
      `${this.STAFF_URL}/${userId}`,
      data
    );
  }

  updateStaffStatus(
    userId: number,
    data: UpdateStaffStatusRequest
  ): Observable<StaffResponse> {
    return this.http.patch<StaffResponse>(
      `${this.STAFF_URL}/${userId}/status`,
      data
    );
  }
}
