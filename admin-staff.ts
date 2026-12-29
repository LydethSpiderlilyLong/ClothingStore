
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { StaffService } from '../../../../core/services/staff.service';
import {
  Staff,
  CreateStaffRequest,
  UpdateStaffRequest
} from '../../../../shared/models/staff.model';

@Component({
  selector: 'app-admin-staff',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-staff.html',
  styleUrl: './admin-staff.css'
})
export class AdminStaff implements OnInit {

  staff: Staff[] = [];

  searchTerm = '';
  selectedStatus = 'All';

  currentPage = 1;
  itemsPerPage = 5;

  isLoading = false;
  isSaving = false;
  isLoadingDetails = false;

  showFormModal = false;
  showDetailsModal = false;

  isEditing = false;

  selectedStaff: Staff | null = null;

  formData = {
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: ''
  };

  errorMessage = '';
  formError = '';
  successMessage = '';

  constructor(
    private staffService: StaffService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStaff();
  }

  loadStaff(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.staffService.getAllStaff().subscribe({
      next: response => {
        this.staff = response.staff || [];
        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Failed to load staff accounts.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get filteredStaff(): Staff[] {
    let result = [...this.staff];

    const keyword = this.searchTerm.trim().toLowerCase();

    if (keyword) {
      result = result.filter(member =>
        member.FullName?.toLowerCase().includes(keyword) ||
        member.Email?.toLowerCase().includes(keyword) ||
        member.Phone?.toLowerCase().includes(keyword)
      );
    }

    if (this.selectedStatus === 'Active') {
      result = result.filter(member => member.IsActive);
    } else if (this.selectedStatus === 'Inactive') {
      result = result.filter(member => !member.IsActive);
    }

    return result;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredStaff.length / this.itemsPerPage);
  }

  get paginatedStaff(): Staff[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredStaff.slice(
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
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  onStatusFilterChange(): void {
    this.currentPage = 1;
  }

  get totalStaff(): number {
    return this.staff.length;
  }

  get activeStaff(): number {
    return this.staff.filter(member => member.IsActive).length;
  }

  get inactiveStaff(): number {
    return this.staff.filter(member => !member.IsActive).length;
  }

  openAddForm(): void {
    this.isEditing = false;
    this.selectedStaff = null;

    this.formData = {
      fullName: '',
      email: '',
      password: '',
      phone: '',
      address: ''
    };

    this.formError = '';
    this.showFormModal = true;
  }

  openEditForm(member: Staff): void {
    this.isEditing = true;
    this.selectedStaff = member;

    this.formData = {
      fullName: member.FullName,
      email: member.Email,
      password: '',
      phone: member.Phone || '',
      address: member.Address || ''
    };

    this.formError = '';
    this.showFormModal = true;
  }

  closeFormModal(): void {
    if (this.isSaving) return;

    this.showFormModal = false;
    this.selectedStaff = null;
    this.formError = '';
  }

  submitStaffForm(): void {
    if (this.isSaving) return;

    const fullName = this.formData.fullName.trim();

    if (fullName.length < 2 || fullName.length > 150) {
      this.formError = 'Full name must be between 2 and 150 characters.';
      return;
    }

    if (!this.isEditing) {
      const email = this.formData.email.trim();

      if (!email) {
        this.formError = 'Email address is required.';
        return;
      }

      if (!this.formData.password ||
          this.formData.password.length < 8) {
        this.formError = 'Password must contain at least 8 characters.';
        return;
      }

      const data: CreateStaffRequest = {
        fullName,
        email,
        password: this.formData.password,
        phone: this.formData.phone.trim(),
        address: this.formData.address.trim()
      };

      this.createStaff(data);
      return;
    }

    if (!this.selectedStaff) return;

    const data: UpdateStaffRequest = {
      fullName,
      phone: this.formData.phone.trim(),
      address: this.formData.address.trim()
    };

    this.updateStaff(this.selectedStaff.UserID, data);
  }

  createStaff(data: CreateStaffRequest): void {
    this.isSaving = true;
    this.formError = '';

    this.staffService.createStaff(data).subscribe({
      next: response => {
        this.successMessage = response.message;
        this.showFormModal = false;
        this.isSaving = false;
        this.loadStaff();
        this.cdr.markForCheck();
      },
      error: error => {
        this.formError =
          error.error?.message || 'Failed to create staff account.';
        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  updateStaff(userId: number, data: UpdateStaffRequest): void {
    this.isSaving = true;
    this.formError = '';

    this.staffService.updateStaff(userId, data).subscribe({
      next: response => {
        this.successMessage = response.message;
        this.showFormModal = false;
        this.isSaving = false;
        this.loadStaff();
        this.cdr.markForCheck();
      },
      error: error => {
        this.formError =
          error.error?.message || 'Failed to update staff account.';
        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  openStaffDetails(member: Staff): void {
    this.showDetailsModal = true;
    this.isLoadingDetails = true;
    this.selectedStaff = null;
    this.errorMessage = '';

    this.staffService.getStaffById(member.UserID).subscribe({
      next: response => {
        this.selectedStaff = response.staff;
        this.isLoadingDetails = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Failed to load staff details.';
        this.isLoadingDetails = false;
        this.cdr.markForCheck();
      }
    });
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedStaff = null;
    this.errorMessage = '';
  }

  toggleStaffStatus(member: Staff): void {
    const newStatus = !member.IsActive;

    const action = newStatus ? 'activate' : 'deactivate';

    if (!confirm(`Are you sure you want to ${action} ${member.FullName}?`)) {
      return;
    }

    this.staffService.updateStaffStatus(member.UserID, {
      isActive: newStatus
    }).subscribe({
      next: response => {
        this.successMessage = response.message;
        this.loadStaff();
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Failed to update staff status.';
        this.cdr.markForCheck();
      }
    });
  }

}
