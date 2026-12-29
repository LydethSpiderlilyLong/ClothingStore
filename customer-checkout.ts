import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  CartService,
  CartResponse
} from '../../../../core/services/cart.service';

import {
  OrderService,
  CheckoutRequest,
  CheckoutResponse
} from '../../../../core/services/order.service';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-customer-checkout',
  standalone: true,
  imports: [CommonModule, DecimalPipe, FormsModule],
  templateUrl: './customer-checkout.html',
  styleUrl: './customer-checkout.css'
})
export class CustomerCheckout implements OnInit {

  cart: CartResponse | null = null;

  shippingAddress = '';
  paymentMethod: 'COD' | 'Online' = 'COD';
  notes = '';

  loadingCart = true;
  placingOrder = false;

  errorMessage = '';
  successMessage = '';

  completedOrder: CheckoutResponse['order'] | null = null;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.loadingCart = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (response) => {
        this.cart = response;
        this.loadingCart = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Checkout cart error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load your shopping bag.';
        this.loadingCart = false;
        this.cdr.detectChanges();
      }
    });
  }

  placeOrder(): void {
    this.errorMessage = '';

    if (!this.cart || this.cart.items.length === 0) {
      this.errorMessage = 'Your shopping bag is empty.';
      return;
    }

    if (!this.shippingAddress.trim()) {
      this.errorMessage = 'Please enter your shipping address.';
      return;
    }

    if (this.shippingAddress.trim().length > 500) {
      this.errorMessage = 'Shipping address cannot exceed 500 characters.';
      return;
    }

    if (this.notes.trim().length > 500) {
      this.errorMessage = 'Notes cannot exceed 500 characters.';
      return;
    }

    const checkoutData: CheckoutRequest = {
      shippingAddress: this.shippingAddress.trim(),
      paymentMethod: this.paymentMethod,
      notes: this.notes.trim()
    };

    this.placingOrder = true;

    this.orderService.checkout(checkoutData).subscribe({
      next: (response) => {
        this.completedOrder = response.order;
        this.successMessage = response.message;
        this.placingOrder = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Checkout error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to place your order. Please try again.';

        this.placingOrder = false;
        this.cdr.detectChanges();
      }
    });
  }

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