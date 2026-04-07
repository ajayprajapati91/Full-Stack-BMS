import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CrudUser } from '../../models/crud-user.model';
import { UpdateUserDto, UserCrudService } from '../../services/user-crud.service';
import { AdminService, BloodRequestRow } from '../../services/admin.service';
import { DONOR_BLOOD_GROUPS } from '../../services/donor-api.service';
import { Router } from '@angular/router';
import { StorageServices } from '../../services/storage.services';

type ToastKind = 'success' | 'error';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardComponent implements OnInit {
  myRoute = inject(Router)
 users: CrudUser[] = [];
  records: CrudUser[] = [];

  viewMode: 'all' | 'byId' | null = null;
  activeId = '';

  idInput: number | null = null;

  Token: string | null = null;

  showUpdateModal = false;
  updateTarget: CrudUser | null = null;
  updateDraft: {
    fullName: string;
    email: string;
    phone: string;
    gender: 'Male' | 'Female' | 'Other';
    city: string;
    password: string;
  } = {
    fullName: '',
    email: '',
    phone: '',
    gender: 'Male',
    city: '',
    password: '',
  };
  cityOptions: string[] = ['Delhi', 'Mumbai', 'Bengaluru', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'];

  showDeleteModal = false;
  deleteTarget: CrudUser | null = null;

  toastText = '';
  toastKind: ToastKind = 'success';
  private toastTimer: number | undefined;
  myStorage=inject(StorageServices)

  currentPage = 1;
  itemsPerPage = 5;

  adminPanel: 'users' | 'donorApproval' | 'bloodStock' | 'bloodRequests' = 'users';
  donorApproveId: number | null = null;
  bloodStockDraft = { bloodGroup: DONOR_BLOOD_GROUPS[0], units: 1 };
  readonly bloodGroupOptions = [...DONOR_BLOOD_GROUPS];
  bloodRequests: BloodRequestRow[] = [];
  loadingBloodRequests = false;
  adminBusy = false;

  bloodStockList: any[] = [];
  
get paginatedRecords() {
  const start = (this.currentPage - 1) * this.itemsPerPage;
  return this.records.slice(start, start + this.itemsPerPage);
}

  get userTotalPages(): number {
    return Math.max(1, Math.ceil(this.records.length / this.itemsPerPage));
  }
  constructor(
    private readonly userCrud: UserCrudService,
    private readonly auth: AuthService,
    private readonly adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.Token = this.auth.getToken();
    this.getAll();
    this.loadStock();
  }
 
  router = inject(Router);
userService = inject(UserCrudService);
storage= inject(StorageServices);



  showProfile() {
 const email = this.storage.getUserEmail();// get number now
 console.log("EMAIL:", email);
  if (!email) {
    alert('Not logged in');
    return;
  }

  // fetch user data
  this.userService.getUserProfileByEmail(email).subscribe({
    next: (user) => {
      localStorage.setItem('currentProfile', JSON.stringify(user));
      this.router.navigate(['/profile']);
    },
    error: (err) => {
      console.error('Failed to load profile', err);
      alert('Unable to load profile');
    }
  });
}

 loadStock() {
  this.userService.getBloodStock().subscribe(res => {
    this.bloodStockList = res;
  });
 }

  logout(): void {
    this.myStorage.removeItem('authToken');
    this.myStorage.removeItem('userId');
    this.myStorage.removeItem('userRole');
    alert('You have successfully logged out');
    this.myRoute.navigate(['/login']);
  }

  setAdminPanel(panel: typeof this.adminPanel): void {
    this.adminPanel = panel;
    if (panel === 'users') {
      this.currentPage = 1;
      this.getAll();
    }
  }

  

  approveDonorById(): void {
    const id = this.donorApproveId;
    if (id == null || id <= 0) {
      this.showToast('Enter a valid donor ID.', 'error');
      return;
    }
    this.adminBusy = true;
    this.adminService.approveDonor(id).subscribe({
      next: (msg) => {
        this.adminBusy = false;
        this.showToast(msg || 'Donor eligibility updated.', 'success');
      },
      error: () => {
        this.adminBusy = false;
        this.showToast('Donor approval request failed.', 'error');
      },
    });
  }

submitBloodStock(): void {
  const u = this.bloodStockDraft.units;

  // ✅ validation
  if (!Number.isFinite(u) || u <= 0) {
    this.showToast('Enter valid units.', 'error');
    return;
  }

  this.adminBusy = true;

  this.adminService
    .addBloodStock({
      bloodGroup: this.bloodStockDraft.bloodGroup,
      units: u
    })
    .subscribe({
      next: (res) => {
        this.adminBusy = false;

        // ✅ show success
        this.showToast('Stock updated successfully.', 'success');

        // ✅ IMPORTANT: reload table
        this.loadStock();

        // ✅ reset form
        // this.bloodStockDraft = {
        //   bloodGroup: '',
        //   units: 0
        // };
      },
      error: (err) => {
        this.adminBusy = false;
        console.error(err);

        this.showToast('Failed to add blood stock.', 'error');
      }
    });
}

  loadBloodRequests(): void {
    this.loadingBloodRequests = true;
    this.adminService.getBloodRequests().subscribe({
      next: (rows) => {
        this.bloodRequests = rows ?? [];
        this.loadingBloodRequests = false;
        if (!this.bloodRequests.length) {
          this.showToast('No blood requests found.', 'error');
        }
      },
      error: () => {
        this.loadingBloodRequests = false;
        this.showToast('Failed to load blood requests.', 'error');
      },
    });
  }

  approveBloodRequestRow(id: number): void {
    this.adminBusy = true;
    this.adminService.approveBloodRequest(id).subscribe({
      next: (msg) => {
        this.adminBusy = false;
        this.showToast(msg || 'Request updated.', 'success');
        this.loadBloodRequests();
      },
      error: () => {
        this.adminBusy = false;
        this.showToast('Approve request failed.', 'error');
      },
    });
  }

  private showToast(message: string, kind: ToastKind): void {
    this.toastText = message;
    this.toastKind = kind;
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastText = '';
    }, 2800);
  }



  getAll(): void {
    this.userCrud.getAll().subscribe({
      next: (users) => {
        const list = Array.isArray(users) ? users : [];
        this.records = list;
        this.viewMode = 'all';
        this.activeId = '';
        this.currentPage = 1;
        if (!list.length) {
          this.showToast('No registrations found yet.', 'error');
        }
      },
      error: () => this.showToast('Failed to load data.', 'error'),
    });
  }

  profileDetails(id: any): void {
  this.myRoute.navigate(['profile', id]);
}

  getById(): void {
    const raw = this.idInput;
    const id = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(id) || id <= 0) {
      this.showToast('Please enter a valid numeric ID.', 'error');
      return;
    }

    this.userCrud.getById(id).subscribe({
      next: (user) => {
        if (!user) {
          this.records = [];
          this.viewMode = 'byId';
          this.activeId = String(id);
          this.showToast(`No record found for ID ${id}.`, 'error');
          return;
        }
        this.records = [user];
        this.viewMode = 'byId';
        this.activeId = String(id);
      },
      error: () => this.showToast('Failed to load record by ID.', 'error'),
    });
  }

  deleteAll(): void {
    const confirmed = window.confirm(
      'Delete ALL records? This will remove every registration from the table.'
    );
    if (!confirmed) return;

    this.userCrud.deleteAll().subscribe({
      next: (count) => {
        this.records = [];
        this.viewMode = null;
        this.activeId = '';
        this.showToast(`Deleted ${count} record(s).`, 'success');
      },
      error: () => this.showToast('Failed to delete all records.', 'error'),
    });
  }

  openUpdate(user: CrudUser): void {
    console.log('Clicked update for:', user);
    this.updateTarget = user;
    this.updateDraft = {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      city: user.city,
      password: '',
    };
    this.showUpdateModal = true;
  }

  cancelUpdate(): void {
    this.showUpdateModal = false;
    this.updateTarget = null;
  }


  downloadReport(): void {
  this.userCrud.downloadReport().subscribe({
    next: (blob: Blob) => {
      const fileURL = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'User_Report.xlsx'; // file name
      a.click();

      window.URL.revokeObjectURL(fileURL);

      this.showToast('Report downloaded successfully.', 'success');
    },
    error: (err) => {
      console.error(err);
      this.showToast('Failed to download report.', 'error');
    }
  });
}


 saveUpdate(): void {
  if (!this.updateTarget) return;

  const patch: UpdateUserDto = {};
  if (this.updateDraft.fullName !== this.updateTarget.fullName) patch.fullName = this.updateDraft.fullName;
  if (this.updateDraft.email !== this.updateTarget.email) patch.email = this.updateDraft.email;
  if (this.updateDraft.phone !== this.updateTarget.phone) patch.phone = this.updateDraft.phone;
  if (this.updateDraft.gender !== this.updateTarget.gender) patch.gender = this.updateDraft.gender;
  if (this.updateDraft.city !== this.updateTarget.city) patch.city = this.updateDraft.city;
  if (this.updateDraft.password.trim()) patch.password = this.updateDraft.password.trim();

  if (Object.keys(patch).length === 0) {
    this.showToast('No changes made.', 'error');
    return;
  }

  console.log('Sending update payload:', patch);

  this.userCrud.updateById(this.updateTarget.id, patch).subscribe({
    next: () => {
      this.showUpdateModal = false;
      this.updateTarget = null;

      // Refresh the table to reflect backend changes
      this.getAll();

      this.showToast('Record updated successfully.', 'success');
    },
    error: (err) => {
      console.error(err);
      this.showToast('Update failed.', 'error');
    },
  });
}

  openDelete(user: CrudUser): void {
    this.deleteTarget = user;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.deleteTarget = null;
  }


  confirmDelete(): void {
  if (!this.deleteTarget) return;

  this.userCrud.deleteById(this.deleteTarget.id).subscribe({
    next: (res) => {
      console.log(res);
      alert("User successfully deleted")

      // Remove from the array used by the table
      this.records = this.records.filter(u => u.id !== this.deleteTarget?.id);

      // Adjust page if current page becomes empty
      const maxPage = Math.ceil(this.records.length / this.itemsPerPage);
      if (this.currentPage > maxPage && maxPage > 0) {
        this.currentPage = maxPage;
      }

      // Close modal
      this.showDeleteModal = false;
      this.deleteTarget = null;

      // Optional toast message
      this.showToast('User deleted successfully.', 'success');
    },
    error: (err) => {
      console.error('Delete failed', err);
      this.showToast('Failed to delete user.', 'error');
    }
  });
}


}
