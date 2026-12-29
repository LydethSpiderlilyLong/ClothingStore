
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';
import { ReportService } from '../../../../core/services/report.service';
import { OrderService } from '../../../../core/services/order.service';
import { InventoryService } from '../../../../core/services/inventory.service';

import { DailySales } from '../../../../shared/models/report.model';
import { Order } from '../../../../shared/models/order.model';
import { InventoryItem } from '../../../../shared/models/inventory.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  constructor(
    private authService: AuthService,
    private reportService: ReportService,
    private orderService: OrderService,
    private inventoryService: InventoryService
  ) {}

  get currentUser() {
    return this.authService.currentUser();
  }

  today = new Date();

  loading = true;
  errorMessage = '';

  totalSales = 0;
  totalOrders = 0;
  pendingOrders = 0;
  lowStockCount = 0;

  dailySales: DailySales[] = [];
  recentOrders: Order[] = [];
  lowStockItems: InventoryItem[] = [];

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    let completedRequests = 0;

    const finishRequest = () => {
      completedRequests++;

      if (completedRequests === 4) {
        this.loading = false;
      }
    };

    // Sales summary
    this.reportService.getSalesSummary().subscribe({
      next: (response) => {
        this.totalSales = response.summary.totalSales;
        this.totalOrders = response.summary.totalOrders;
        this.pendingOrders = response.summary.pendingOrders;
        finishRequest();
      },
      error: () => {
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Last 7 days sales
    const dateTo = this.formatDate(new Date());
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    const dateFrom = this.formatDate(startDate);

    this.reportService.getDailySales(dateFrom, dateTo).subscribe({
      next: (response) => {
        this.dailySales = response.dailySales || [];
        finishRequest();
      },
      error: () => {
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Recent orders
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        this.recentOrders = [...(response.orders || [])]
          .sort((a, b) =>
            new Date(b.CreatedAt).getTime() -
            new Date(a.CreatedAt).getTime()
          )
          .slice(0, 5);

        finishRequest();
      },
      error: () => {
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });

    // Low stock
    this.inventoryService.getLowStock(10).subscribe({
      next: (response) => {
        this.lowStockItems = response.data || [];
        this.lowStockCount = response.total ?? this.lowStockItems.length;
        finishRequest();
      },
      error: () => {
        this.errorMessage = 'Unable to load some dashboard information.';
        finishRequest();
      }
    });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  get maximumSales(): number {
    return Math.max(
      ...this.dailySales.map(day => Number(day.TotalSales) || 0),
      1
    );
  }

  getBarHeight(sales: number): number {
    return Math.max((Number(sales) / this.maximumSales) * 100, 3);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(Number(amount) || 0);
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }
}
