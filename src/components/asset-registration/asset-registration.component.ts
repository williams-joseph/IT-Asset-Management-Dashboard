import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ItamService, Asset } from '../../services/itam.service';

@Component({
  selector: 'app-asset-registration',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="space-y-6 max-w-5xl mx-auto">
      <div class="flex flex-col">
         <h1 class="text-2xl font-bold text-gray-800">Asset Registration</h1>
         <p class="text-sm text-gray-500">Register and document new IT assets</p>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 class="text-lg font-semibold text-green-700 mb-6 flex items-center">
            <span class="text-xl mr-2">+</span> New Asset Information
        </h2>

        <form [formGroup]="assetForm" (ngSubmit)="onSubmit()" class="space-y-8">
            <!-- Basic Information -->
            <div>
                <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Basic Information</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Asset Name <span class="text-red-500">*</span></label>
                        <input formControlName="name" type="text" placeholder="e.g., Dell Laptop 15-inch" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors" [class.border-red-500]="isInvalid('name')">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Asset Type <span class="text-red-500">*</span></label>
                        <select formControlName="type" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors bg-white">
                            <option value="">Select asset type</option>
                            <option value="Laptop">Laptop</option>
                            <option value="Desktop">Desktop</option>
                            <option value="Monitor">Monitor</option>
                            <option value="Printer">Printer</option>
                            <option value="Mobile">Mobile Device</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Serial Number <span class="text-red-500">*</span></label>
                        <input formControlName="serialNumber" type="text" placeholder="e.g., SN123456789" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors" [class.border-red-500]="isInvalid('serialNumber')">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Model</label>
                        <input formControlName="model" type="text" placeholder="e.g., XPS 15 9500" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors">
                    </div>
                    <div class="md:col-span-2">
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Manufacturer</label>
                        <input formControlName="manufacturer" type="text" placeholder="e.g., Dell, HP, Apple" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors">
                    </div>
                </div>
            </div>

            <!-- Financial Information -->
            <div>
                 <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Financial Details</h3>
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Purchase Date</label>
                        <input formControlName="purchaseDate" type="date" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Purchase Value ($)</label>
                        <input formControlName="purchaseValue" type="number" min="0" placeholder="0.00" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors">
                    </div>
                 </div>
            </div>

            <!-- Location -->
            <div>
                 <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Location & Status</h3>
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Current Location</label>
                         <select formControlName="location" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors bg-white">
                            <option value="Storage">Storage</option>
                            <option value="IT Dept">IT Dept</option>
                            <option value="Finance">Finance Dept</option>
                            <option value="HR">HR Office</option>
                            <option value="Legal">Legal Office</option>
                            <option value="Conference Room">Conference Room</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-gray-500 mb-1">Status</label>
                        <select formControlName="status" class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors bg-white">
                            <option value="Available">Available</option>
                            <option value="Maintenance">Under Maintenance</option>
                            <option value="Broken">Broken/Retired</option>
                        </select>
                    </div>
                 </div>
            </div>

            <!-- Additional Info -->
            <div>
                 <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Additional Information</h3>
                 <div>
                    <label class="block text-xs font-semibold text-gray-500 mb-1">Notes</label>
                    <textarea formControlName="notes" rows="3" placeholder="Additional notes, specifications, or remarks..." class="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm transition-colors"></textarea>
                 </div>
            </div>

            <div class="flex justify-end pt-4">
                <button type="submit" [disabled]="assetForm.invalid" class="bg-[#10b981] hover:bg-[#059669] text-white font-medium py-2 px-6 rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Register Asset
                </button>
            </div>
        </form>
      </div>
      
      @if (showSuccess()) {
        <div class="fixed bottom-4 right-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative animate-bounce" role="alert">
          <strong class="font-bold">Success!</strong>
          <span class="block sm:inline"> Asset registered successfully.</span>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AssetRegistrationComponent {
  fb: FormBuilder = inject(FormBuilder);
  itam = inject(ItamService);
  showSuccess = signal(false);

  assetForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    type: ['', Validators.required],
    serialNumber: ['', Validators.required],
    model: [''],
    manufacturer: [''],
    purchaseDate: [null],
    purchaseValue: [null],
    location: ['Storage'],
    status: ['Available'],
    notes: ['']
  });

  isInvalid(field: string): boolean {
    const control = this.assetForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.assetForm.valid) {
      const formVal = this.assetForm.value;
      const newAsset: Asset = {
        id: `AST-${Math.floor(100 + Math.random() * 900)}`, // Simple ID gen
        ...formVal,
        purchaseDate: formVal.purchaseDate ? new Date(formVal.purchaseDate) : undefined,
        purchaseValue: formVal.purchaseValue ? parseFloat(formVal.purchaseValue) : undefined,
        assignedTo: null
      };
      
      this.itam.addAsset(newAsset);
      this.assetForm.reset({
        location: 'Storage',
        status: 'Available',
        type: ''
      });
      
      this.showSuccess.set(true);
      setTimeout(() => this.showSuccess.set(false), 3000);
    }
  }
}