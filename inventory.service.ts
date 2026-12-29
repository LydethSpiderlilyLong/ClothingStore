
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  InventoryListResponse,
  LowStockResponse,
  MovementHistoryResponse,
  StockMovementResponse
} from '../../shared/models/inventory.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private readonly INVENTORY_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.INVENTORY}`;

  constructor(private http: HttpClient) {}

  // Get all inventory
  getInventory(): Observable<InventoryListResponse> {
    return this.http.get<InventoryListResponse>(
      this.INVENTORY_URL
    );
  }

  // Get low-stock inventory
  getLowStock(
    threshold: number = 10
  ): Observable<LowStockResponse> {
    const params = new HttpParams()
      .set('threshold', threshold);

    return this.http.get<LowStockResponse>(
      `${this.INVENTORY_URL}/low-stock`,
      { params }
    );
  }

  // Stock In
  stockIn(
    variantId: number,
    quantity: number,
    reason: string
  ): Observable<StockMovementResponse> {
    return this.http.post<StockMovementResponse>(
      `${this.INVENTORY_URL}/${variantId}/stock-in`,
      { quantity, reason }
    );
  }

  // Stock Out
  stockOut(
    variantId: number,
    quantity: number,
    reason: string
  ): Observable<StockMovementResponse> {
    return this.http.post<StockMovementResponse>(
      `${this.INVENTORY_URL}/${variantId}/stock-out`,
      { quantity, reason }
    );
  }

  // Get movement history
  getMovementHistory(
    variantId?: number
  ): Observable<MovementHistoryResponse> {

    let params = new HttpParams();

    if (variantId !== undefined) {
      params = params.set('variantId', variantId);
    }

    return this.http.get<MovementHistoryResponse>(
      `${this.INVENTORY_URL}/movements`,
      { params }
    );
  }
}
