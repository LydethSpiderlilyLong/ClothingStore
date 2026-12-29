
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ProductService,
  CreateProductRequest
} from '../../../../core/services/product.service';

import { CategoryService } from '../../../../core/services/category.service';

import { API_CONFIG } from '../../../../core/config/api.config';

import { Product } from '../../../../shared/models/product.model';
import { Category } from '../../../../shared/models/category.model';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css'
})
export class AdminProducts implements OnInit {

  products: Product[] = [];
  categories: Category[] = [];

  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 5;

  isLoading = false;
  isSaving = false;
  isLoadingCategories = false;

  showAddForm = false;

  // Add Product Image
  selectedImageFile: File | null = null;
  selectedImagePreview = '';
  imageError = '';

  // Edit Product
  showEditForm = false;
  editingProductId: number | null = null;
  isLoadingEdit = false;
  isUpdating = false;
  isDeletingProductId: number | null = null;
  isUpdatingStatusProductId: number | null = null;

  editProduct = {
    categoryId: 0,
    productName: '',
    description: '',
    price: 0,
    imageURL: ''
  };

  // Edit Product Image
  editImageFile: File | null = null;
  editImagePreview = '';
  editImageError = '';

  // Image display
  readonly imageBaseUrl = API_CONFIG.BASE_URL.replace(/\/api\/?$/, '');
  failedProductImages: Record<number, boolean> = {};
  detailImageFailed = false;

  // View Product Details
  showViewModal = false;
  selectedProduct: Product | null = null;
  isLoadingDetails = false;
  detailError = '';

  errorMessage = '';
  categoryError = '';
  formError = '';
  editFormError = '';
  successMessage = '';

  // Add Product Form Data
  newProduct = {
    categoryId: 0,
    productName: '',
    description: '',
    price: 0,
    imageURL: ''
  };

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  // Load Products
  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getAdminProducts().subscribe({
      next: (response) => {
        this.products = response.products;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Products API Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load products.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Load Categories
  loadCategories(): void {
    this.isLoadingCategories = true;
    this.categoryError = '';

    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories = response.categories;
        this.isLoadingCategories = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Categories API Error:', error);

        this.categoryError =
          error.error?.message || 'Failed to load categories.';

        this.isLoadingCategories = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Activate or Deactivate Product
  toggleProductStatus(product: Product): void {

    const newStatus = !product.IsActive;

    const action = newStatus ? 'activate' : 'deactivate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${product.ProductName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.isUpdatingStatusProductId = product.ProductID;

    this.productService.updateProductStatus(
      product.ProductID,
      newStatus
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;

        this.isUpdatingStatusProductId = null;

        this.loadProducts();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Update Product Status Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to update product status.';

        this.isUpdatingStatusProductId = null;
        this.cdr.markForCheck();
      }
    });
  }

  // Open Add Product Form
  openAddForm(): void {
    this.showAddForm = true;
    this.formError = '';
    this.successMessage = '';
    this.imageError = '';
  }

  // Close Add Product Form
  closeAddForm(): void {
    this.showAddForm = false;
    this.formError = '';
    this.resetForm();
  }

  // Reset Add Product Form
  resetForm(): void {
    this.newProduct = {
      categoryId: 0,
      productName: '',
      description: '',
      price: 0,
      imageURL: ''
    };

    this.selectedImageFile = null;
    this.selectedImagePreview = '';
    this.imageError = '';
  }

  // Select Add Product Image
  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.imageError = '';
    this.selectedImageFile = null;
    this.selectedImagePreview = '';

    if (!file) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.imageError = 'Please select a JPG, PNG, or WEBP image.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.imageError = 'Image size cannot exceed 5 MB.';
      input.value = '';
      return;
    }

    this.selectedImageFile = file;
    this.selectedImagePreview = URL.createObjectURL(file);

    this.cdr.markForCheck();
  }

  // Convert stored image paths into full image URLs
  getImageUrl(imageURL: string | null): string {
    if (!imageURL) {
      return '';
    }

    if (/^https?:\/\//i.test(imageURL)) {
      return imageURL;
    }

    return `${this.imageBaseUrl}${imageURL.startsWith('/') ? '' : '/'}${imageURL}`;
  }

  // Handle Product Thumbnail Error
  onProductImageError(productId: number): void {
    this.failedProductImages[productId] = true;
    this.cdr.markForCheck();
  }

  // Handle Detail Image Error
  onDetailImageError(): void {
    this.detailImageFailed = true;
    this.cdr.markForCheck();
  }

  // Create Product
  createProduct(): void {
    this.formError = '';
    this.successMessage = '';

    const productData: CreateProductRequest = {
      categoryId: Number(this.newProduct.categoryId),
      productName: this.newProduct.productName.trim(),
      description: this.newProduct.description.trim(),
      price: Number(this.newProduct.price),
      imageURL: this.newProduct.imageURL.trim()
    };

    if (!productData.categoryId) {
      this.formError = 'Please select a category.';
      return;
    }

    if (productData.productName.length < 2) {
      this.formError = 'Product name must contain at least 2 characters.';
      return;
    }

    if (
      !Number.isFinite(productData.price) ||
      productData.price < 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(productData.price))
    ) {
      this.formError = 'Please enter a valid price with up to 2 decimal places.';
      return;
    }

    if ((productData.description || '').length > 1000) {
      this.formError = 'Description cannot exceed 1000 characters.';
      return;
    }

    if (!this.selectedImageFile && (productData.imageURL || '').length > 500) {
      this.formError = 'Image URL cannot exceed 500 characters.';
      return;
    }

    if (this.selectedImageFile && productData.imageURL) {
      this.formError = 'Please select an image OR enter an image URL, not both.';
      return;
    }

    if (this.imageError) {
      this.formError = this.imageError;
      return;
    }

    this.isSaving = true;

    this.productService.createProduct(
      productData,
      this.selectedImageFile
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.isSaving = false;
        this.showAddForm = false;
        this.resetForm();
        this.loadProducts();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Create Product Error:', error);

        this.formError =
          error.error?.message || 'Failed to create product.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Open Edit Product Form
  openEditForm(productId: number): void {
    this.showEditForm = true;
    this.isLoadingEdit = true;
    this.editingProductId = productId;

    this.editFormError = '';
    this.editImageError = '';
    this.successMessage = '';

    this.editImageFile = null;
    this.editImagePreview = '';

    this.productService.getProductById(productId).subscribe({
      next: (response) => {
        const product = response.product;

        this.editProduct = {
          categoryId: Number(product.CategoryID),
          productName: product.ProductName || '',
          description: product.Description || '',
          price: Number(product.Price),
          imageURL: product.ImageURL || ''
        };

        this.editImagePreview = product.ImageURL
          ? this.getImageUrl(product.ImageURL)
          : '';

        this.isLoadingEdit = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Load Product for Editing Error:', error);

        this.editFormError =
          error.error?.message || 'Failed to load product information.';

        this.isLoadingEdit = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Select Replacement Product Image
  onEditImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.editImageError = '';
    this.editImageFile = null;

    if (!file) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.editImageError = 'Please select a JPG, PNG, or WEBP image.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.editImageError = 'Image size cannot exceed 5 MB.';
      input.value = '';
      return;
    }

    this.editImageFile = file;
    this.editImagePreview = URL.createObjectURL(file);

    this.cdr.markForCheck();
  }

  // Update Product
  updateProduct(): void {
    this.editFormError = '';
    this.successMessage = '';

    if (this.editingProductId === null) {
      this.editFormError = 'No product selected for editing.';
      return;
    }

    const productData: CreateProductRequest = {
      categoryId: Number(this.editProduct.categoryId),
      productName: this.editProduct.productName.trim(),
      description: this.editProduct.description.trim(),
      price: Number(this.editProduct.price),
      imageURL: this.editProduct.imageURL.trim()
    };

    if (!productData.categoryId) {
      this.editFormError = 'Please select a category.';
      return;
    }

    if (productData.productName.length < 2) {
      this.editFormError = 'Product name must contain at least 2 characters.';
      return;
    }

    if (
      !Number.isFinite(productData.price) ||
      productData.price < 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(productData.price))
    ) {
      this.editFormError = 'Please enter a valid price with up to 2 decimal places.';
      return;
    }

    if ((productData.description || '').length > 1000) {
      this.editFormError = 'Description cannot exceed 1000 characters.';
      return;
    }

    if ((productData.imageURL || '').length > 500) {
      this.editFormError = 'Image URL cannot exceed 500 characters.';
      return;
    }

    if (this.editImageError) {
      this.editFormError = this.editImageError;
      return;
    }

    this.isUpdating = true;

    this.productService.updateProduct(
      this.editingProductId,
      productData,
      this.editImageFile
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Product updated successfully.';

        this.isUpdating = false;
        this.showEditForm = false;

        this.resetEditForm();
        this.loadProducts();

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Update Product Error:', error);

        this.editFormError =
          error.error?.message || 'Failed to update product.';

        this.isUpdating = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Close Edit Product Form
  closeEditForm(): void {
    if (this.isUpdating) {
      return;
    }

    this.showEditForm = false;
    this.resetEditForm();
  }

  // Reset Edit Product Form
  resetEditForm(): void {
    this.editingProductId = null;

    this.editProduct = {
      categoryId: 0,
      productName: '',
      description: '',
      price: 0,
      imageURL: ''
    };

    this.editImageFile = null;
    this.editImagePreview = '';
    this.editImageError = '';
    this.editFormError = '';
    this.isLoadingEdit = false;
  }
  // Delete Product
  deleteProduct(productId: number): void {

    const product = this.products.find(
      item => item.ProductID === productId
    );

    if (!product) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.ProductName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.isDeletingProductId = productId;

    this.productService.deleteProduct(productId).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Product deleted successfully.';

        this.isDeletingProductId = null;

        this.loadProducts();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.log('Backend Error Message:', error.error);

        this.errorMessage =
          error.error?.message || 'Failed to delete product.';

        this.isDeletingProductId = null;
        this.cdr.markForCheck();
      }
    });
  }

  // Open Product Details
  viewProduct(productId: number): void {
    this.showViewModal = true;
    this.selectedProduct = null;
    this.isLoadingDetails = true;
    this.detailError = '';
    this.detailImageFailed = false;

    this.productService.getProductById(productId).subscribe({
      next: (response) => {
        this.selectedProduct = response.product;
        this.isLoadingDetails = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Product Details API Error:', error);

        this.detailError =
          error.error?.message || 'Failed to load product details.';

        this.isLoadingDetails = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Close Product Details
  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedProduct = null;
    this.detailError = '';
    this.detailImageFailed = false;
  }

  // Search Products
  get filteredProducts(): Product[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.products;
    }

    return this.products.filter(product =>
      product.ProductName.toLowerCase().includes(search) ||
      product.CategoryName.toLowerCase().includes(search) ||
      product.ProductID.toString().includes(search)
    );
  }
  // Pagination Logic
  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.itemsPerPage);
  }

  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredProducts.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get activeProducts(): number {
    return this.products.filter(product => product.IsActive).length;
  }

  get inactiveProducts(): number {
    return this.products.filter(product => !product.IsActive).length;
  }
}
