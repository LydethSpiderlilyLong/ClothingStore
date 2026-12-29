
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../../../core/services/report.service';

import {
  SalesSummary,
  DailySales,
  MonthlySales,
  YearlySales,
  BestSellingProduct,
  PaymentMethodSales
} from '../../../../shared/models/report.model';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './admin-reports.html',
  styleUrl: './admin-reports.css'
})
export class AdminReports implements OnInit {

  isLoading = false;
  errorMessage = '';

  dateFrom = '';
  dateTo = '';

  selectedYear = new Date().getFullYear();
  yearFrom: number | null = null;
  yearTo: number | null = null;

  bestSellingLimit = 10;

  summary: SalesSummary = {
    totalOrders: 0,
    nonCancelledOrders: 0,
    cancelledOrders: 0,
    totalSales: 0,
    completedSales: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    processingOrders: 0,
    completedOrders: 0
  };

  dailySales: DailySales[] = [];
  monthlySales: MonthlySales[] = [];
  yearlySales: YearlySales[] = [];
  bestSellingProducts: BestSellingProduct[] = [];
  paymentMethodSales: PaymentMethodSales[] = [];

  constructor(
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loadDateReports();
    this.loadMonthlySales();
    this.loadYearlySales();
  }

  loadDateReports(): void {
    if (this.dateFrom && this.dateTo && this.dateFrom > this.dateTo) {
      this.errorMessage = 'Start date cannot be later than end date.';
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    let completedRequests = 0;

    const finishRequest = (): void => {
      completedRequests++;

      if (completedRequests === 4) {
        this.isLoading = false;
      }

      this.cdr.markForCheck();
    };

    this.reportService
      .getSalesSummary(this.dateFrom, this.dateTo)
      .subscribe({
        next: (response) => {
          this.summary = response.summary;
          finishRequest();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load sales summary.';
          finishRequest();
        }
      });

    this.reportService
      .getDailySales(this.dateFrom, this.dateTo)
      .subscribe({
        next: (response) => {
          this.dailySales = response.dailySales || [];
          finishRequest();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load daily sales.';
          finishRequest();
        }
      });

    this.reportService
      .getBestSellingProducts(
        this.dateFrom,
        this.dateTo,
        this.bestSellingLimit
      )
      .subscribe({
        next: (response) => {
          this.bestSellingProducts = response.bestSellingProducts || [];
          finishRequest();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load best-selling products.';
          finishRequest();
        }
      });

    this.reportService
      .getSalesByPaymentMethod(this.dateFrom, this.dateTo)
      .subscribe({
        next: (response) => {
          this.paymentMethodSales = response.paymentMethodSales || [];
          finishRequest();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load payment method report.';
          finishRequest();
        }
      });
  }

  loadMonthlySales(): void {
    this.reportService
      .getMonthlySales(this.selectedYear)
      .subscribe({
        next: (response) => {
          this.monthlySales = response.monthlySales || [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load monthly sales.';
          this.cdr.markForCheck();
        }
      });
  }

  loadYearlySales(): void {
    this.reportService
      .getYearlySales(
        this.yearFrom || undefined,
        this.yearTo || undefined
      )
      .subscribe({
        next: (response) => {
          this.yearlySales = response.yearlySales || [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Unable to load yearly sales.';
          this.cdr.markForCheck();
        }
      });
  }

  applyFilters(): void {
    this.loadDateReports();
  }

  applyYearFilter(): void {
    if (this.selectedYear < 2000 || this.selectedYear > 2100) {
      this.errorMessage = 'Please enter a year between 2000 and 2100.';
      return;
    }

    this.errorMessage = '';
    this.loadMonthlySales();
  }

  applyYearRange(): void {
    if (
      (this.yearFrom !== null && (this.yearFrom < 2000 || this.yearFrom > 2100)) ||
      (this.yearTo !== null && (this.yearTo < 2000 || this.yearTo > 2100))
    ) {
      this.errorMessage = 'Please enter years between 2000 and 2100.';
      return;
    }

    if (
      this.yearFrom !== null &&
      this.yearTo !== null &&
      this.yearFrom > this.yearTo
    ) {
      this.errorMessage = 'Start year cannot be later than end year.';
      return;
    }

    this.errorMessage = '';
    this.loadYearlySales();
  }

  resetFilters(): void {
    this.dateFrom = '';
    this.dateTo = '';
    this.bestSellingLimit = 10;
    this.loadDateReports();
  }

  formatMonth(month: number): string {
    return new Date(2000, month - 1, 1).toLocaleString('en-US', {
      month: 'long'
    });
  }

  formatCurrency(amount: number | null | undefined): string {
    return `$${Number(amount || 0).toFixed(2)}`;
  }

  getSalesBarWidth(amount: number): number {
    const maximum = Math.max(
      ...this.dailySales.map(item => Number(item.TotalSales || 0)),
      1
    );

    return Math.max((Number(amount || 0) / maximum) * 100, 2);
  }
  printReport(): void {
    window.print();
  }
}
