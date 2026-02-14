import { enableProdMode, importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation, Routes } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { AppComponent } from './src/app.component';
import { DashboardComponent } from './src/components/dashboard/dashboard.component';
import { AssetRegistrationComponent } from './src/components/asset-registration/asset-registration.component';
import { AssetAssignmentComponent } from './src/components/asset-assignment/asset-assignment.component';
import { InventoryManagementComponent } from './src/components/inventory/inventory.component';



const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'registration', component: AssetRegistrationComponent },
  { path: 'assignment', component: AssetAssignmentComponent },
  { path: 'inventory', component: InventoryManagementComponent },
];

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withHashLocation()),
    importProvidersFrom(ReactiveFormsModule)
  ]
}).catch(err => console.error(err));

// AI Studio always uses an `index.tsx` file for all project types.
