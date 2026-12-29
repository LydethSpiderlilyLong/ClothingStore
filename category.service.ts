
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';
import {
  Category,
  CategoryListResponse
} from '../../shared/models/category.model';

interface CategoryResponse {
  success: boolean;
  message: string;
  category: Category;
}

interface CategoryStatusResponse {
  success: boolean;
  message: string;
  category: {
    CategoryID: number;
    CategoryName: string;
    IsActive: boolean;
  };
}

interface CategoryDeleteResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private readonly CATEGORY_URL =
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`;

  constructor(private http: HttpClient) {}

  // Get active categories
  getCategories(): Observable<CategoryListResponse> {
    return this.http.get<CategoryListResponse>(
      this.CATEGORY_URL
    );
  }

  // Get all categories for Admin
  getAdminCategories(): Observable<CategoryListResponse> {
    return this.http.get<CategoryListResponse>(
      `${this.CATEGORY_URL}/admin`
    );
  }

  // Get category by ID
  getCategoryById(
    id: number
  ): Observable<{ success: boolean; category: Category }> {
    return this.http.get<{ success: boolean; category: Category }>(
      `${this.CATEGORY_URL}/${id}`
    );
  }

  // Create category
  createCategory(data: {
    categoryName: string;
    description: string;
  }): Observable<CategoryResponse> {
    return this.http.post<CategoryResponse>(
      this.CATEGORY_URL,
      data
    );
  }

  // Update category
  updateCategory(
    id: number,
    data: {
      categoryName: string;
      description: string;
    }
  ): Observable<CategoryResponse> {
    return this.http.put<CategoryResponse>(
      `${this.CATEGORY_URL}/${id}`,
      data
    );
  }

  // Activate or deactivate category
  updateCategoryStatus(
    id: number,
    isActive: boolean
  ): Observable<CategoryStatusResponse> {
    return this.http.patch<CategoryStatusResponse>(
      `${this.CATEGORY_URL}/${id}/status`,
      { isActive }
    );
  }

  // Delete category
  deleteCategory(
    id: number
  ): Observable<CategoryDeleteResponse> {
    return this.http.delete<CategoryDeleteResponse>(
      `${this.CATEGORY_URL}/${id}`
    );
  }
}
