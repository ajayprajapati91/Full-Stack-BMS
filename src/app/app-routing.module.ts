import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { About } from './components/about/about';
import { Help } from './components/help/help';
import { Home } from './components/home/home';
import { ErrorPage } from './components/error-page/error-page';
import { Profile } from './components/profile/profile';
import { authguardGuard } from './guards/authguard-guard';
import { Donor } from './components/donor/donor';
import { Hospital } from './components/hospital/hospital';
import { DonorHomeComponent } from './components/donor/donor-home';
import { DonorRegisterComponent } from './components/donor/donor-register';
import { DonorProfileComponent } from './components/donor/donor-profile';
import { Donate } from './components/donor/donate';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'about', component: About },
  { path: 'help', component: Help },
  { path: 'profile/:id', component: Profile },
  { path: 'profile', component: Profile },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authguardGuard],
    data: { role: 'ADMIN' },
    children: [{ path: 'profile/:id', component: Profile }],
  },
  {
    path: 'hospital',
    component: Hospital,
    canActivate: [authguardGuard],
    data: { role: 'HOSPITAL' },
  },
  {
    path: 'donor',
    component: Donor,
    canActivate: [authguardGuard],
    data: { role: 'DONOR' },
    children: [
      { path: '', pathMatch: 'full', component: DonorHomeComponent },
      { path: 'register', component: DonorRegisterComponent },
      { path: 'profile', component: DonorProfileComponent },
      { path: 'donate', component: Donate },
    ],
  },
  { path: '**', component: ErrorPage },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
