import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';
import { OrderService } from '../../../../core/services/order.service';
import { InventoryService } from '../../../../core/services/inventory.service';
import { ReportService } from '../../../../core/services/report.service';

import { Order } from '../../../../shared/models/order.model';
import { InventoryItem } from '../../../../shared/models/inventory.model';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './staff-dashboard.html',
  styleUrl: './staff-dashboard.css'
})
export class StaffDashboard implements OnInit {

  constructor(
  private authService: AuthService,
  private router: Router,
  private orderService: OrderService,
  private inventoryService: InventoryService,
  private reportService: ReportService,
  private cdr: ChangeDetectorRef
) {}

  get currentUser() {
    return this.authService.currentUser();
  }

  today = new Date();

  loading = true;
  errorMessage = '';

  totalOrders = 0;
  pendingOrders = 0;
  processingOrders = 0;
  completedOrders = 0;
  lowStockCount = 0;

  todaySales = 0;
  todayOrderCount = 0;
  completedSales = 0;

  recentOrders: Order[] = [];
  lowStockItems: InventoryItem[] = [];

  ngOnInit(): void {
    console.log('Staff Dashboard initialized');
    this.loadDashboard();
  }

  loadDashboard(): void {
    console.log('Staff dashboard: loadDashboard() started');

    this.loading = true;
    this.errorMessage = '';

    let completedRequests = 0;
    const totalRequests = 3;

    const finishRequest = (): void => {
  completedRequests++;

  console.log(
    `Dashboard requests completed: ${completedRequests}/${totalRequests}`
  );

  if (completedRequests >= totalRequests) {
    this.loading = false;
    console.log('Staff dashboard loading completed');
  }

  this.cdr.detectChanges();
};
    // 1. Load Orders
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        console.log('Orders API SUCCESS:', response);

        const orders = response.orders || [];

        this.totalOrders = orders.length;

        this.pendingOrders = orders.filter(
          order => order.OrderStatus === 'Pending'
        ).length;

        this.processingOrders = orders.filter(
          order => order.OrderStatus === 'Processing'
        ).length;

        this.completedOrders = orders.filter(
          order => order.OrderStatus === 'Completed'
        ).length;

        this.recentOrders = [...orders]
          .sort((a, b) =>
            new Date(b.CreatedAt).getTime() -
            new Date(a.CreatedAt).getTime()
          )
          .slice(0, 5);

        finishRequest();
      },

      error: (error) => {
        console.error('Orders API FAILED:', error);

        this.errorMessage =
          'Unable to load some dashboard information.';

        finishRequest();
      }
    });

    // 2. Load Low Stock
    this.inventoryService.getLowStock(10).subscribe({
      next: (response) => {
        console.log('Low Stock API SUCCESS:', response);

        this.lowStockItems = response.data || [];

        this.lowStockCount =
          response.total ?? this.lowStockItems.length;

        finishRequest();
      },

      error: (error) => {
        console.error('Low Stock API FAILED:', error);

        this.errorMessage =
          'Unable to load some dashboard information.';

        finishRequest();
      }
    });

    // 3. Load Today's Sales
    const todayDate = new Date();

    const dateString = [
      todayDate.getFullYear(),
      String(todayDate.getMonth() + 1).padStart(2, '0'),
      String(todayDate.getDate()).padStart(2, '0')
    ].join('-');

    this.reportService
      .getSalesSummary(dateString, dateString)
      .subscribe({
        next: (response) => {
          console.log('Sales Summary API SUCCESS:', response);

          const summary = response.summary;

          this.todaySales = summary?.totalSales || 0;
          this.todayOrderCount = summary?.totalOrders || 0;
          this.completedSales = summary?.completedSales || 0;

          finishRequest();
        },

        error: (error) => {
          console.error('Sales Summary API FAILED:', error);

          this.errorMessage =
            'Unable to load some dashboard information.';

          finishRequest();
        }
      });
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

  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login'])
    });
  }
}
