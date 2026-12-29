
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CategoryService } from '../../../../core/services/category.service';
import { Category } from '../../../../shared/models/category.model';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css'
})
export class AdminCategories implements OnInit {

  categories: Category[] = [];

  searchTerm = '';
  currentPage = 1;
  itemsPerPage = 5;

  isLoading = false;
  isSaving = false;
  isUpdating = false;

  showAddForm = false;
  showEditForm = false;
  showViewModal = false;

  editingCategoryId: number | null = null;
  selectedCategory: Category | null = null;

  isDeletingCategoryId: number | null = null;
  isUpdatingStatusCategoryId: number | null = null;

  newCategory = {
    categoryName: '',
    description: ''
  };

  editCategory = {
    categoryName: '',
    description: ''
  };

  errorMessage = '';
  formError = '';
  editFormError = '';
  successMessage = '';

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Load Categories
  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getAdminCategories().subscribe({
      next: (response) => {
        this.categories = response.categories || [];

        this.isLoading = false;

        if (this.currentPage > this.totalPages) {
          this.currentPage = Math.max(1, this.totalPages);
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Categories API Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load categories.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Search Categories
  get filteredCategories(): Category[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.categories;
    }

    return this.categories.filter(category =>
      category.CategoryName.toLowerCase().includes(search) ||
      category.CategoryID.toString().includes(search)
    );
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  // Pagination
  get totalPages(): number {
    return Math.ceil(
      this.filteredCategories.length / this.itemsPerPage
    );
  }

  get paginatedCategories(): Category[] {
    const startIndex =
      (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredCategories.slice(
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

  // Summary Counts
  get totalCategories(): number {
    return this.categories.length;
  }

  get activeCategories(): number {
    return this.categories.filter(
      category => category.IsActive
    ).length;
  }

  get inactiveCategories(): number {
    return this.categories.filter(
      category => !category.IsActive
    ).length;
  }

  // Open Add Category Form
  openAddForm(): void {
    this.resetAddForm();

    this.showAddForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  // Close Add Category Form
  closeAddForm(): void {
    if (this.isSaving) {
      return;
    }

    this.showAddForm = false;
    this.resetAddForm();
  }

  // Reset Add Form
  resetAddForm(): void {
    this.newCategory = {
      categoryName: '',
      description: ''
    };

    this.formError = '';
  }

  // Create Category
  createCategory(): void {
    this.formError = '';
    this.successMessage = '';

    const categoryName =
      this.newCategory.categoryName.trim();

    const description =
      this.newCategory.description.trim();

    if (categoryName.length < 2 || categoryName.length > 100) {
      this.formError =
        'Category name must be between 2 and 100 characters.';
      return;
    }

    if (description.length > 1000) {
      this.formError =
        'Description cannot exceed 1000 characters.';
      return;
    }

    this.isSaving = true;

    this.categoryService.createCategory({
      categoryName,
      description
    }).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Category created successfully.';

        this.isSaving = false;
        this.showAddForm = false;

        this.resetAddForm();
        this.currentPage = 1;

        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Create Category Error:', error);

        this.formError =
          error.error?.message || 'Failed to create category.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Open Edit Category Form
  openEditForm(category: Category): void {
    this.editingCategoryId = category.CategoryID;

    this.editCategory = {
      categoryName: category.CategoryName || '',
      description: category.Description || ''
    };

    this.editFormError = '';
    this.successMessage = '';
    this.errorMessage = '';

    this.showEditForm = true;
  }

  // Close Edit Category Form
  closeEditForm(): void {
    if (this.isUpdating) {
      return;
    }

    this.showEditForm = false;
    this.resetEditForm();
  }

  // Reset Edit Form
  resetEditForm(): void {
    this.editingCategoryId = null;

    this.editCategory = {
      categoryName: '',
      description: ''
    };

    this.editFormError = '';
  }

  // Update Category
  updateCategory(): void {
    this.editFormError = '';
    this.successMessage = '';

    if (this.editingCategoryId === null) {
      this.editFormError =
        'No category selected for editing.';
      return;
    }

    const categoryName =
      this.editCategory.categoryName.trim();

    const description =
      this.editCategory.description.trim();

    if (categoryName.length < 2 || categoryName.length > 100) {
      this.editFormError =
        'Category name must be between 2 and 100 characters.';
      return;
    }

    if (description.length > 1000) {
      this.editFormError =
        'Description cannot exceed 1000 characters.';
      return;
    }

    this.isUpdating = true;

    this.categoryService.updateCategory(
      this.editingCategoryId,
      {
        categoryName,
        description
      }
    ).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Category updated successfully.';

        this.isUpdating = false;
        this.showEditForm = false;

        this.resetEditForm();
        this.loadCategories();

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Update Category Error:', error);

        this.editFormError =
          error.error?.message || 'Failed to update category.';

        this.isUpdating = false;
        this.cdr.markForCheck();
      }
    });
  }

  // View Category Details
  viewCategory(category: Category): void {
    this.selectedCategory = category;
    this.showViewModal = true;
  }

  // Close Category Details
  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedCategory = null;
  }

  // Activate or Deactivate Category
  toggleCategoryStatus(category: Category): void {
    const newStatus = !category.IsActive;

    const action = newStatus
      ? 'activate'
      : 'deactivate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.CategoryName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.isUpdatingStatusCategoryId =
      category.CategoryID;

    this.categoryService.updateCategoryStatus(
      category.CategoryID,
      newStatus
    ).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Category status updated successfully.';

        this.isUpdatingStatusCategoryId = null;

        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Update Category Status Error:', error);

        this.errorMessage =
          error.error?.message ||
          'Failed to update category status.';

        this.isUpdatingStatusCategoryId = null;
        this.cdr.markForCheck();
      }
    });
  }

  // Delete Category
  deleteCategory(categoryId: number): void {
    const category = this.categories.find(
      item => item.CategoryID === categoryId
    );

    if (!category) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.CategoryName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.isDeletingCategoryId = categoryId;

    this.categoryService.deleteCategory(categoryId).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Category deleted successfully.';

        this.isDeletingCategoryId = null;

        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Delete Category Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to delete category.';

        this.isDeletingCategoryId = null;
        this.cdr.markForCheck();
      }
    });
  }
}
