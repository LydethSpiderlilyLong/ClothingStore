
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  Product,
  ProductListResponse
} from '../../shared/models/product.model';

export interface CreateProductRequest {
  categoryId: number;
  productName: string;
  description?: string;
  price: number;
  imageURL?: string;
}

export interface CreateProductResponse {
  success: boolean;
  message: string;
  product: Product;
}

export interface DeleteProductResponse {
  success: boolean;
  message: string;
}
export interface UpdateProductStatusResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly PRODUCT_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`;

  constructor(private http: HttpClient) {}

  // Get all products
  getProducts(): Observable<ProductListResponse> {
    return this.http.get<ProductListResponse>(
      this.PRODUCT_URL
    );
  }

  // Get all products for Admin (including inactive products)
  getAdminProducts(): Observable<ProductListResponse> {
    return this.http.get<ProductListResponse>(
      `${this.PRODUCT_URL}/admin`
    );
  }


  // Get product by ID
  getProductById(
    id: number
  ): Observable<{ success: boolean; product: Product }> {
    return this.http.get<{ success: boolean; product: Product }>(
      `${this.PRODUCT_URL}/${id}`
    );
  }

  // Create new product
  createProduct(
    data: CreateProductRequest,
    imageFile?: File | null
  ): Observable<CreateProductResponse> {

    const formData = new FormData();

    formData.append('categoryId', String(data.categoryId));
    formData.append('productName', data.productName);
    formData.append('description', data.description || '');
    formData.append('price', String(data.price));

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (data.imageURL) {
      formData.append('imageURL', data.imageURL);
    }

    return this.http.post<CreateProductResponse>(
      this.PRODUCT_URL,
      formData
    );
  }

  // Update existing product
  updateProduct(
    id: number,
    data: CreateProductRequest,
    imageFile?: File | null
  ): Observable<CreateProductResponse> {

    const formData = new FormData();

    formData.append('categoryId', String(data.categoryId));
    formData.append('productName', data.productName);
    formData.append('description', data.description || '');
    formData.append('price', String(data.price));

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (data.imageURL) {
      formData.append('imageURL', data.imageURL);
    }

    return this.http.put<CreateProductResponse>(
      `${this.PRODUCT_URL}/${id}`,
      formData
    );
  }

  // Delete product
  deleteProduct(
    id: number
  ): Observable<DeleteProductResponse> {
    return this.http.delete<DeleteProductResponse>(
      `${this.PRODUCT_URL}/${id}`
    );
  }
    // Activate or deactivate product
  updateProductStatus(
    id: number,
    isActive: boolean
  ): Observable<UpdateProductStatusResponse> {
    return this.http.patch<UpdateProductStatusResponse>(
      `${this.PRODUCT_URL}/${id}/status`,
      { isActive }
    );
  }
}
