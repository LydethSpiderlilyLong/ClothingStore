
import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';
import {
  OrderService,
  CustomerOrder
} from '../../../../core/services/order.service';

import {
  CartService,
  CartResponse
} from '../../../../core/services/cart.service';

import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../shared/models/product.model';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './customer-dashboard.html',
  styleUrl: './customer-dashboard.css'
})
export class CustomerDashboard implements OnInit {

  loading = true;
  errorMessage = '';

  orders: CustomerOrder[] = [];
  cart: CartResponse | null = null;
  products: Product[] = [];

  totalOrders = 0;
  totalCartItems = 0;
  cartSubtotal = 0;
  pendingOrders = 0;

  constructor(
    private authService: AuthService,
    private orderService: OrderService,
    private cartService: CartService,
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  get currentUser() {
    return this.authService.currentUser();
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    let completedRequests = 0;
    const totalRequests = 3;

    const finishRequest = (): void => {
      completedRequests++;

      if (completedRequests >= totalRequests) {
        this.loading = false;
      }

      this.cdr.detectChanges();
    };

    // Load customer orders
    this.orderService.getMyOrders().subscribe({
      next: (response) => {
        this.orders = response.orders || [];
        this.totalOrders = response.totalOrders || 0;

        this.pendingOrders = this.orders.filter(
          order => order.OrderStatus === 'Pending'
        ).length;

        finishRequest();
      },
      error: (error) => {
        console.error('Customer orders error:', error);
        this.errorMessage = 'Unable to load your orders.';
        finishRequest();
      }
    });

    // Load shopping cart
    this.cartService.getCart().subscribe({
      next: (response) => {
        this.cart = response;
        this.totalCartItems = response.totalItems || 0;
        this.cartSubtotal = response.subtotal || 0;

        finishRequest();
      },
      error: (error) => {
        console.error('Customer cart error:', error);
        finishRequest();
      }
    });

    // Load products
    this.productService.getProducts().subscribe({
      next: (response) => {
        this.products = (response.products || [])
          .filter(product => product.IsActive)
          .slice(0, 4);

        finishRequest();
      },
      error: (error) => {
        console.error('Customer products error:', error);
        finishRequest();
      }
    });
  }

  // Logout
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

  // Customer navigation
  goToDashboard(): void {
    this.router.navigate(['/customer']);
  }

  goToShop(): void {
    this.router.navigate(['/customer/shop']);
  }

  goToCart(): void {
    this.router.navigate(['/customer/cart']);
  }

  goToOrders(): void {
    this.router.navigate(['/customer/orders']);
  }

}
