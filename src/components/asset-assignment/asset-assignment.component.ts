import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ItamService, Asset } from '../../services/itam.service';

@Component({
  selector: 'app-asset-assignment',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-end">
        <div>
           <h1 class="text-2xl font-bold text-gray-800">Asset Assignment</h1>
           <p class="text-sm text-gray-500">Assign available IT assets to staff members</p>
        </div>
        <div class="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-md border border-green-200">
            {{ availableCount() }} Available Assets
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
         <div class="flex items-center text-green-700">
           <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
           <span class="font-medium text-sm">Filter by Asset Type</span>
         </div>
         <select (change)="setFilter($event)" class="border border-gray-200 text-sm rounded-lg p-2 focus:ring-green-500 focus:border-green-500 block w-64">
           <option value="All">All Asset Types</option>
           <option value="Laptop">Laptop</option>
           <option value="Desktop">Desktop</option>
           <option value="Monitor">Monitor</option>
           <option value="Printer">Printer</option>
           <option value="Mobile">Mobile</option>
         </select>
      </div>

      <!-- Asset Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (asset of filteredAssets(); track asset.id) {
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div class="p-5">
              <div class="flex items-start justify-between mb-4">
                 <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                        @if (asset.type === 'Laptop') { <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> }
                        @else if (asset.type === 'Desktop') { <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> }
                        @else if (asset.type === 'Printer') { <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg> }
                        @else { <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
                    </div>
                    <div>
                        <h3 class="font-bold text-gray-800 text-sm">{{ asset.name }}</h3>
                        <p class="text-xs text-gray-400">{{ asset.type }}</p>
                    </div>
                 </div>
              </div>
              
              <div class="space-y-2 mb-4">
                 <div class="flex justify-between text-xs">
                    <span class="text-gray-500">Asset ID:</span>
                    <span class="font-semibold text-gray-700">{{ asset.id }}</span>
                 </div>
                 <div class="flex justify-between text-xs">
                    <span class="text-gray-500">Serial Number:</span>
                    <span class="font-semibold text-gray-700">{{ asset.serialNumber }}</span>
                 </div>
                 <div class="flex justify-between text-xs">
                    <span class="text-gray-500">Location:</span>
                    <span class="font-semibold text-gray-700">{{ asset.location }}</span>
                 </div>
                 <div class="flex justify-between text-xs items-center">
                    <span class="text-gray-500">Status:</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-600 uppercase">{{ asset.status }}</span>
                 </div>
              </div>

              <div class="pt-4 border-t border-gray-100 text-center">
                 <button (click)="openAssignmentModal(asset)" class="text-xs font-bold text-green-600 hover:text-green-800 transition-colors flex items-center justify-center w-full">
                    Click to assign this asset <span class="ml-1">→</span>
                 </button>
              </div>
            </div>
          </div>
        } @empty {
            <div class="col-span-full text-center py-10 text-gray-400 bg-white rounded-xl">No available assets of this type.</div>
        }
      </div>

      <!-- Modal -->
      @if (selectedAsset()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
            <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out]">
                <div class="bg-white p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center">
                       <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                       Assign Asset: {{ selectedAsset()?.name }}
                    </h3>
                    <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <div class="p-6">
                    <p class="text-sm text-gray-500 mb-6">Fill in the staff details and generate an assignment document for tracking purposes.</p>
                    
                    <div class="bg-gray-50 p-4 rounded-lg mb-6 text-sm grid grid-cols-2 gap-4">
                        <div><span class="text-gray-500 block text-xs">ID</span> <span class="font-medium">{{selectedAsset()?.id}}</span></div>
                        <div><span class="text-gray-500 block text-xs">Type</span> <span class="font-medium">{{selectedAsset()?.type}}</span></div>
                        <div class="col-span-2"><span class="text-gray-500 block text-xs">Serial</span> <span class="font-medium">{{selectedAsset()?.serialNumber}}</span></div>
                    </div>

                    <form [formGroup]="assignForm" (ngSubmit)="confirmAssignment()">
                        <div class="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 mb-1">Staff Name <span class="text-red-500">*</span></label>
                                <input formControlName="staffName" type="text" placeholder="e.g. John Doe" class="w-full px-3 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 mb-1">Staff ID <span class="text-red-500">*</span></label>
                                <input formControlName="staffId" type="text" placeholder="e.g. EMP-001" class="w-full px-3 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 mb-1">Department <span class="text-red-500">*</span></label>
                                <input formControlName="department" type="text" placeholder="e.g. Finance" class="w-full px-3 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500 text-sm">
                            </div>
                             <div>
                                <label class="block text-xs font-semibold text-gray-500 mb-1">Role</label>
                                <input formControlName="role" type="text" placeholder="e.g. Manager" class="w-full px-3 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500 text-sm">
                            </div>
                             <div class="col-span-2">
                                <label class="block text-xs font-semibold text-gray-500 mb-1">Email</label>
                                <input formControlName="email" type="email" placeholder="staff@ecowas.int" class="w-full px-3 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500 text-sm">
                            </div>
                        </div>

                        @if (errorMessage()) {
                            <div class="mb-4 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                                {{ errorMessage() }}
                            </div>
                        }

                        <div class="flex justify-end pt-4 border-t border-gray-100 space-x-3">
                            <button type="button" (click)="closeModal()" class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button type="submit" class="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm flex items-center">
                                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                                Generate Document & Assign
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AssetAssignmentComponent {
  itam = inject(ItamService);
  fb: FormBuilder = inject(FormBuilder);
  
  filterType = signal<string>('All');
  selectedAsset = signal<Asset | null>(null);
  errorMessage = signal<string | null>(null);

  assignForm: FormGroup = this.fb.group({
      staffName: ['', Validators.required],
      staffId: ['', Validators.required],
      department: ['', Validators.required],
      role: [''],
      email: ['', [Validators.required, Validators.email]]
  });

  filteredAssets = computed(() => {
    return this.itam.assets().filter(a => 
        a.status === 'Available' && 
        (this.filterType() === 'All' || a.type === this.filterType())
    );
  });

  availableCount = computed(() => this.filteredAssets().length);

  setFilter(event: Event) {
    this.filterType.set((event.target as HTMLSelectElement).value);
  }

  openAssignmentModal(asset: Asset) {
      this.selectedAsset.set(asset);
      this.assignForm.reset();
      this.errorMessage.set(null);
  }

  closeModal() {
      this.selectedAsset.set(null);
  }

  confirmAssignment() {
    if (this.assignForm.invalid) {
        this.errorMessage.set('Please fill in all required fields.');
        return;
    }

    const asset = this.selectedAsset();
    if (!asset) return;

    try {
        this.itam.assignAsset(asset.id, this.assignForm.value);
        
        // Simulate Document Generation
        this.printAssignmentDocument(asset, this.assignForm.value);
        
        this.closeModal();
    } catch (e: any) {
        this.errorMessage.set(e.message);
    }
  }

  printAssignmentDocument(asset: Asset, staff: any) {
    // In a real app, this would generate a PDF. 
    // Here we simulate it with a print window or just an alert/log as it's an environment constraint.
    // Ideally we would open a new window with a printable template.
    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
        printWindow.document.write(`
            <html>
            <head><title>Asset Assignment Form</title>
            <style>body { font-family: sans-serif; padding: 40px; } h1 { border-bottom: 2px solid #333; padding-bottom: 10px; } .section { margin-bottom: 20px; } label { font-weight: bold; display: block; margin-top: 10px;} </style>
            </head>
            <body>
                <h1>IT Asset Assignment Form</h1>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                
                <div class="section">
                    <h3>Asset Details</h3>
                    <p><label>Asset ID:</label> ${asset.id}</p>
                    <p><label>Type:</label> ${asset.type}</p>
                    <p><label>Model:</label> ${asset.name} (${asset.model})</p>
                    <p><label>Serial Number:</label> ${asset.serialNumber}</p>
                </div>

                <div class="section">
                    <h3>Assigned To</h3>
                    <p><label>Name:</label> ${staff.staffName}</p>
                    <p><label>Staff ID:</label> ${staff.staffId}</p>
                    <p><label>Department:</label> ${staff.department}</p>
                </div>

                <div class="section" style="margin-top: 50px; border-top: 1px dashed #ccc; padding-top: 20px;">
                    <p>I acknowledge receipt of the above asset and agree to the IT policies.</p>
                    <br><br>
                    <p>__________________________<br>Signature</p>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }
  }
}