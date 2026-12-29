
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  SalesSummaryResponse,
  DailySalesResponse,
  MonthlySalesResponse,
  YearlySalesResponse,
  BestSellingProductsResponse,
  PaymentMethodSalesResponse
} from '../../shared/models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private readonly REPORTS_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REPORTS}`;

  constructor(private http: HttpClient) {}

  getSalesSummary(dateFrom?: string, dateTo?: string):
    Observable<SalesSummaryResponse> {

    let params = new HttpParams();

    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);

    return this.http.get<SalesSummaryResponse>(
      `${this.REPORTS_URL}/sales/summary`,
      { params }
    );
  }

  getDailySales(dateFrom?: string, dateTo?: string):
    Observable<DailySalesResponse> {

    let params = new HttpParams();

    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);

    return this.http.get<DailySalesResponse>(
      `${this.REPORTS_URL}/sales/daily`,
      { params }
    );
  }

  getMonthlySales(year?: number):
    Observable<MonthlySalesResponse> {

    let params = new HttpParams();

    if (year) params = params.set('year', year.toString());

    return this.http.get<MonthlySalesResponse>(
      `${this.REPORTS_URL}/sales/monthly`,
      { params }
    );
  }

  getYearlySales(yearFrom?: number, yearTo?: number):
    Observable<YearlySalesResponse> {

    let params = new HttpParams();

    if (yearFrom) params = params.set('yearFrom', yearFrom.toString());
    if (yearTo) params = params.set('yearTo', yearTo.toString());

    return this.http.get<YearlySalesResponse>(
      `${this.REPORTS_URL}/sales/yearly`,
      { params }
    );
  }

  getBestSellingProducts(
    dateFrom?: string,
    dateTo?: string,
    limit: number = 10
  ): Observable<BestSellingProductsResponse> {

    let params = new HttpParams()
      .set('limit', limit.toString());

    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);

    return this.http.get<BestSellingProductsResponse>(
      `${this.REPORTS_URL}/products/best-selling`,
      { params }
    );
  }

  getSalesByPaymentMethod(
    dateFrom?: string,
    dateTo?: string
  ): Observable<PaymentMethodSalesResponse> {

    let params = new HttpParams();

    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);

    return this.http.get<PaymentMethodSalesResponse>(
      `${this.REPORTS_URL}/sales/payment-methods`,
      { params }
    );
  }
}
