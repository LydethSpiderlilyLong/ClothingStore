
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

export interface ProductVariant {
  VariantID: number;
  ProductID: number;
  ProductName?: string;
  SKU: string;
  Size: string;
  Color: string;
  StockQuantity: number;
  IsActive: boolean;
}

export interface VariantListResponse {
  message: string;
  data: ProductVariant[];
}

export interface VariantResponse {
  message: string;
  data: ProductVariant;
}

@Injectable({
  providedIn: 'root'
})
export class VariantService {

  private readonly VARIANT_URL =
    `${API_CONFIG.BASE_URL}/variants`;

  constructor(private http: HttpClient) {}

  getVariantsByProduct(
    productId: number
  ): Observable<VariantListResponse> {
    return this.http.get<VariantListResponse>(
      `${this.VARIANT_URL}/product/${productId}`
    );
  }

  getVariantById(
    variantId: number
  ): Observable<VariantResponse> {
    return this.http.get<VariantResponse>(
      `${this.VARIANT_URL}/${variantId}`
    );
  }
}
