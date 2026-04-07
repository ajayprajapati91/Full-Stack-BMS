import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StorageServices } from '../../services/storage.services';

@Component({
  selector: 'app-donor',
  standalone: false,
  templateUrl: './donor.html',
  styleUrls: ['./donor.css'],
})
export class Donor {
   myRoute = inject(Router)
   myStorage=inject(StorageServices)

 logout(): void {
    this.myStorage.removeItem('authToken');
    this.myStorage.removeItem('userId');
    this.myStorage.removeItem('userRole');
    alert('You have successfully logged out');
    this.myRoute.navigate(['/login']);
  }
}
