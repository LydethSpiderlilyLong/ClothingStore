import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  OrderService,
  CustomerOrder
} from '../../../../core/services/order.service';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-customer-orders',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe],
  templateUrl: './customer-orders.html',
  styleUrl: './customer-orders.css'
})
export class CustomerOrders implements OnInit {

  orders: CustomerOrder[] = [];

  loading = true;
  errorMessage = '';
  successMessage = '';

  cancellingOrderId: number | null = null;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getMyOrders().subscribe({
      next: (response) => {
        this.orders = response.orders || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load customer orders error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your orders.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  canCancel(order: CustomerOrder): boolean {
    const allowedStatus =
      order.OrderStatus === 'Pending' ||
      order.OrderStatus === 'Confirmed';

    const onlinePaid =
      order.PaymentMethod?.toLowerCase() === 'online' &&
      order.PaymentStatus?.toLowerCase() === 'paid';

    return allowedStatus && !onlinePaid;
  }

  cancelOrder(order: CustomerOrder): void {
    if (this.cancellingOrderId !== null) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.OrderNumber}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.cancellingOrderId = order.OrderID;

    this.orderService.cancelMyOrder(order.OrderID).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.cancellingOrderId = null;
        this.loadOrders();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Cancel order error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to cancel this order.';

        this.cancellingOrderId = null;
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'paid':
        return 'status-success';

      case 'cancelled':
      case 'failed':
        return 'status-danger';

      case 'processing':
      case 'confirmed':
        return 'status-progress';

      default:
        return 'status-pending';
    }
  }

  goToDashboard(): void {
    this.router.navigate(['/customer']);
  }

  goToShop(): void {
    this.router.navigate(['/customer/shop']);
  }

  continueShopping(): void {
    this.router.navigate(['/customer/shop']);
  }

  goToCart(): void {
    this.router.navigate(['/customer/cart']);
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }
}