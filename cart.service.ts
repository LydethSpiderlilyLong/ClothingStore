
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

export interface CartItem {
  CartItemID: number;
  CartID: number;
  VariantID: number;
  Quantity: number;
  AddedAt: string;
  ProductID: number;
  ProductName: string;
  ImageURL: string | null;
  Price: number;
  SKU: string;
  Size: string;
  Color: string;
  StockQuantity: number;
  Subtotal: number;
}

export interface CartResponse {
  message: string;
  cartId: number;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly CART_URL =
    `${API_CONFIG.BASE_URL}/cart`;

  constructor(private http: HttpClient) {}

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.CART_URL);
  }

  addToCart(
    variantId: number,
    quantity: number = 1
  ): Observable<any> {
    return this.http.post<any>(
      `${this.CART_URL}/items`,
      { variantId, quantity }
    );
  }

  updateCartItem(
    itemId: number,
    quantity: number
  ): Observable<any> {
    return this.http.put<any>(
      `${this.CART_URL}/items/${itemId}`,
      { quantity }
    );
  }

  removeCartItem(itemId: number): Observable<any> {
    return this.http.delete<any>(
      `${this.CART_URL}/items/${itemId}`
    );
  }

  clearCart(): Observable<any> {
    return this.http.delete<any>(this.CART_URL);
  }
}
