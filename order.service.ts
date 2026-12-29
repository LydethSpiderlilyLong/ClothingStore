import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  OrderListResponse,
  OrderDetailResponse,
  UpdateOrderStatusResponse
} from '../../shared/models/order.model';

// Customer order interfaces
export interface CustomerOrder {
  OrderID: number;
  OrderNumber: string;
  OrderStatus: string;
  PaymentMethod: string;
  PaymentStatus: string | null;
  Subtotal: number;
  Discount: number;
  ShippingFee: number;
  TotalAmount: number;
  CreatedAt: string;
  TotalItems: number;
}

export interface CustomerOrderListResponse {
  message: string;
  totalOrders: number;
  orders: CustomerOrder[];
}

export interface CustomerOrderCancelResponse {
  message: string;
  order: {
    orderId: number;
    orderNumber: string;
    previousStatus: string;
    newStatus: string;
    stockRestored: boolean;
  };
}

// Checkout interfaces
export interface CheckoutRequest {
  shippingAddress: string;
  paymentMethod: 'COD' | 'Online';
  notes?: string;
}

export interface CheckoutResponse {
  message: string;
  order: {
    orderId: number;
    orderNumber: string;
    customerId: number;
    orderStatus: string;
    paymentMethod: string;
    paymentStatus: string;
    subtotal: number;
    discount: number;
    shippingFee: number;
    totalAmount: number;
    shippingAddress: string;
    notes: string | null;
    items: {
      variantId: number;
      productId: number;
      productName: string;
      sku: string;
      size: string;
      color: string;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly ORDERS_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}`;

  constructor(private http: HttpClient) {}

  // =====================================
  // ADMIN AND STAFF ORDER METHODS
  // =====================================

  getAllOrders(): Observable<OrderListResponse> {
    return this.http.get<OrderListResponse>(
      this.ORDERS_URL
    );
  }

  getOrderById(orderId: number): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(
      `${this.ORDERS_URL}/${orderId}`
    );
  }

  updateOrderStatus(
    orderId: number,
    status: string
  ): Observable<UpdateOrderStatusResponse> {
    return this.http.patch<UpdateOrderStatusResponse>(
      `${this.ORDERS_URL}/${orderId}/status`,
      { status }
    );
  }

  // =====================================
  // CUSTOMER ORDER METHODS
  // =====================================

  getMyOrders(): Observable<CustomerOrderListResponse> {
    return this.http.get<CustomerOrderListResponse>(
      `${this.ORDERS_URL}/my-orders`
    );
  }

  getMyOrderById(orderId: number): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(
      `${this.ORDERS_URL}/my-orders/${orderId}`
    );
  }

  cancelMyOrder(
    orderId: number
  ): Observable<CustomerOrderCancelResponse> {
    return this.http.patch<CustomerOrderCancelResponse>(
      `${this.ORDERS_URL}/my-orders/${orderId}/cancel`,
      {}
    );
  }

  // =====================================
  // CUSTOMER CHECKOUT
  // =====================================

  checkout(
    data: CheckoutRequest
  ): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(
      `${this.ORDERS_URL}/checkout`,
      data
    );
  }
}