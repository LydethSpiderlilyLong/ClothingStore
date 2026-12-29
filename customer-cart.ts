import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  CartService,
  CartResponse,
  CartItem
} from '../../../../core/services/cart.service';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-customer-cart',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './customer-cart.html',
  styleUrl: './customer-cart.css'
})
export class CustomerCart implements OnInit {
  cart: CartResponse | null = null;
  loading = true;
  errorMessage = '';
  successMessage = '';
  updatingItemId: number | null = null;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (response) => {
        this.cart = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load cart error:', error);
        this.errorMessage = error.error?.message || 'Unable to load your shopping bag.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  increaseQuantity(item: CartItem): void {
    if (item.Quantity >= item.StockQuantity) {
      this.errorMessage = 'You cannot add more than the available stock.';
      return;
    }

    this.updateQuantity(item, item.Quantity + 1);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.Quantity <= 1) {
      return;
    }

    this.updateQuantity(item, item.Quantity - 1);
  }

  updateQuantity(item: CartItem, quantity: number): void {
    this.updatingItemId = item.CartItemID;
    this.errorMessage = '';

    this.cartService.updateCartItem(item.CartItemID, quantity).subscribe({
      next: () => {
        this.updatingItemId = null;
        this.loadCart();
      },
      error: (error) => {
        this.updatingItemId = null;
        this.errorMessage = error.error?.message || 'Unable to update quantity.';
        this.cdr.detectChanges();
      }
    });
  }

  removeItem(item: CartItem): void {
    if (!confirm(`Remove ${item.ProductName} from your bag?`)) {
      return;
    }

    this.cartService.removeCartItem(item.CartItemID).subscribe({
      next: () => {
        this.successMessage = 'Item removed from your bag.';
        this.loadCart();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to remove this item.';
        this.cdr.detectChanges();
      }
    });
  }

  clearCart(): void {
    if (!confirm('Are you sure you want to remove all items from your bag?')) {
      return;
    }

    this.cartService.clearCart().subscribe({
      next: () => {
        this.successMessage = 'Your shopping bag is now empty.';
        this.loadCart();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to clear your bag.';
        this.cdr.detectChanges();
      }
    });
  }

  continueShopping(): void {
    this.router.navigate(['/customer/shop']);
  }

  goToCheckout(): void {
    if (!this.cart || this.cart.items.length === 0) {
      return;
    }

    this.router.navigate(['/customer/checkout']);
  }

  goToDashboard(): void {
    this.router.navigate(['/customer']);
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }
}