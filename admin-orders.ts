import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { OrderService } from '../../../../core/services/order.service';

import {
  Order,
  OrderDetail
} from '../../../../shared/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css'
})
export class AdminOrders implements OnInit {

  orders: Order[] = [];

  searchTerm = '';
  selectedStatus = 'All';

  currentPage = 1;
  itemsPerPage = 5;

  isLoading = false;
  isSaving = false;
  isLoadingDetails = false;

  showDetailsModal = false;
  showStatusModal = false;

  selectedOrder: OrderDetail | null = null;
  orderToUpdate: Order | null = null;

  newStatus = '';

  errorMessage = '';
  formError = '';
  successMessage = '';

  readonly statuses = [
    'Pending',
    'Confirmed',
    'Processing',
    'Completed',
    'Cancelled'
  ];

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  // Load all orders
  loadOrders(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.orderService.getAllOrders().subscribe({

      next: (response) => {

        this.orders = response.orders || [];

        this.currentPage = 1;
        this.isLoading = false;

        this.cdr.markForCheck();
      },

      error: (error) => {

        this.errorMessage =
          error.error?.message || 'Failed to load orders.';

        this.isLoading = false;

        this.cdr.markForCheck();
      }

    });
  }

  // Search and filter
  get filteredOrders(): Order[] {

    let result = [...this.orders];

    const keyword = this.searchTerm.trim().toLowerCase();

    if (keyword) {

      result = result.filter(order =>
        order.OrderNumber?.toLowerCase().includes(keyword) ||
        order.CustomerName?.toLowerCase().includes(keyword) ||
        order.CustomerEmail?.toLowerCase().includes(keyword)
      );

    }

    if (this.selectedStatus !== 'All') {

      result = result.filter(order =>
        order.OrderStatus === this.selectedStatus
      );

    }

    return result;
  }

  // Pagination
  get totalPages(): number {
    return Math.ceil(this.filteredOrders.length / this.itemsPerPage);
  }

  get paginatedOrders(): Order[] {

    const start = (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredOrders.slice(
      start,
      start + this.itemsPerPage
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  changePage(page: number): void {

    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  onStatusFilterChange(): void {
    this.currentPage = 1;
  }

  // Summary
  get totalOrders(): number {
    return this.orders.length;
  }

  get pendingOrders(): number {
    return this.orders.filter(
      order => order.OrderStatus === 'Pending'
    ).length;
  }

  get processingOrders(): number {
    return this.orders.filter(
      order => order.OrderStatus === 'Processing'
    ).length;
  }

  get completedOrders(): number {
    return this.orders.filter(
      order => order.OrderStatus === 'Completed'
    ).length;
  }

  // Status styling
  getStatusClass(status: string): string {

    switch (status) {

      case 'Pending':
        return 'status-pending';

      case 'Confirmed':
        return 'status-confirmed';

      case 'Processing':
        return 'status-processing';

      case 'Completed':
        return 'status-completed';

      case 'Cancelled':
        return 'status-cancelled';

      default:
        return '';
    }
  }

  // Payment styling
  getPaymentClass(status: string | null): string {

    switch (status) {

      case 'Paid':
        return 'payment-paid';

      case 'Pending':
        return 'payment-pending';

      case 'Failed':
        return 'payment-failed';

      case 'Refunded':
        return 'payment-refunded';

      default:
        return 'payment-unknown';
    }
  }

  // View order details
  openOrderDetails(order: Order): void {

    this.showDetailsModal = true;
    this.isLoadingDetails = true;

    this.selectedOrder = null;
    this.errorMessage = '';

    this.orderService.getOrderById(order.OrderID).subscribe({

      next: (response) => {

        this.selectedOrder = response.order;

        this.isLoadingDetails = false;

        this.cdr.markForCheck();
      },

      error: (error) => {

        this.errorMessage =
          error.error?.message || 'Failed to load order details.';

        this.isLoadingDetails = false;

        this.cdr.markForCheck();
      }

    });
  }

  closeDetailsModal(): void {

    this.showDetailsModal = false;
    this.selectedOrder = null;
    this.errorMessage = '';
  }

  // Available status transitions
  getAvailableStatuses(order: Order): string[] {

    const transitions: Record<string, string[]> = {

      Pending: ['Confirmed', 'Cancelled'],

      Confirmed: ['Processing', 'Cancelled'],

      Processing: ['Completed'],

      Completed: [],

      Cancelled: []

    };

    return transitions[order.OrderStatus] || [];
  }

  // Open status modal
  openStatusModal(order: Order): void {

    const available = this.getAvailableStatuses(order);

    if (available.length === 0) {
      return;
    }

    this.orderToUpdate = order;
    this.newStatus = available[0];

    this.formError = '';
    this.showStatusModal = true;
  }

  closeStatusModal(): void {

    if (this.isSaving) {
      return;
    }

    this.showStatusModal = false;
    this.orderToUpdate = null;
    this.newStatus = '';
    this.formError = '';
  }

  // Submit status update
  submitStatusUpdate(): void {

    if (!this.orderToUpdate || !this.newStatus) {
      return;
    }

    const order = this.orderToUpdate;

    this.isSaving = true;
    this.formError = '';
    this.successMessage = '';

    this.orderService.updateOrderStatus(
      order.OrderID,
      this.newStatus
    ).subscribe({

      next: (response) => {

        this.successMessage = response.message;

        this.showStatusModal = false;
        this.orderToUpdate = null;

        this.isSaving = false;

        this.loadOrders();

        this.cdr.markForCheck();
      },

      error: (error) => {

        this.formError =
          error.error?.message || 'Failed to update order status.';

        this.isSaving = false;

        this.cdr.markForCheck();
      }

    });
  }

}