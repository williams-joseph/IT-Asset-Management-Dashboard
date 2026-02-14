import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ItamService, Asset, HistoryLog } from '../../services/itam.service';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-inventory-management',
  standalone: true,
  imports: [FormsModule, CommonModule],
  providers: [CurrencyPipe, DatePipe],
  template: `
    <div class="space-y-6">
       <!-- Header stats -->
       <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-[#eef2ff] p-6 rounded-xl border border-indigo-100 flex justify-between items-center">
             <div><p class="text-xs text-indigo-500 font-bold uppercase mb-1">Total Assets</p><h2 class="text-3xl font-bold text-indigo-700">{{ itam.totalAssets() }}</h2></div>
             <div class="w-10 h-10 bg-indigo-200 rounded-full flex items-center justify-center text-indigo-600"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div>
          </div>
           <div class="bg-[#ecfdf5] p-6 rounded-xl border border-green-100 flex justify-between items-center">
             <div><p class="text-xs text-green-500 font-bold uppercase mb-1">Assigned Assets</p><h2 class="text-3xl font-bold text-green-700">{{ itam.assignedAssets() }}</h2></div>
             <div class="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center text-green-600"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg></div>
          </div>
           <div class="bg-[#fffbeb] p-6 rounded-xl border border-yellow-100 flex justify-between items-center">
             <div><p class="text-xs text-yellow-500 font-bold uppercase mb-1">Unassigned Assets</p><h2 class="text-3xl font-bold text-yellow-700">{{ itam.availableAssets() }}</h2></div>
             <div class="w-10 h-10 bg-yellow-200 rounded-full flex items-center justify-center text-yellow-600"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg></div>
          </div>
       </div>

       <!-- Toolbar -->
       <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex space-x-2">
             <button (click)="setTab('all')" [class.bg-gray-100]="activeTab()!=='all'" [class.bg-green-50]="activeTab()==='all'" [class.text-green-700]="activeTab()==='all'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-colors">All Assets</button>
             <button (click)="setTab('assigned')" [class.bg-gray-100]="activeTab()!=='assigned'" [class.bg-green-50]="activeTab()==='assigned'" [class.text-green-700]="activeTab()==='assigned'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-colors">Assigned</button>
             <button (click)="setTab('unassigned')" [class.bg-gray-100]="activeTab()!=='unassigned'" [class.bg-green-50]="activeTab()==='unassigned'" [class.text-green-700]="activeTab()==='unassigned'" class="px-4 py-1.5 rounded-full text-sm font-medium transition-colors">Unassigned</button>
          </div>
          <div class="flex space-x-3">
             <div class="relative">
                <input type="text" [(ngModel)]="searchQuery" placeholder="Search assets..." class="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-green-500 focus:border-green-500 w-64">
                <svg class="w-4 h-4 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
             </div>
             <select [(ngModel)]="filterType" class="border border-gray-200 text-sm rounded-lg px-3 py-2 focus:ring-green-500 focus:border-green-500">
                <option value="All">All Types</option>
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Monitor">Monitor</option>
             </select>
          </div>
       </div>

       <!-- Table -->
       <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="overflow-x-auto">
             <table class="w-full text-sm text-left text-gray-500">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-100">
                   <tr>
                      <th class="px-6 py-3">Asset ID</th>
                      <th class="px-6 py-3">Asset Name</th>
                      <th class="px-6 py-3">Type</th>
                      <th class="px-6 py-3">Serial Number</th>
                      <th class="px-6 py-3">Assigned To</th>
                      <th class="px-6 py-3">Department</th>
                      <th class="px-6 py-3">Status</th>
                      <th class="px-6 py-3 text-right">Actions</th>
                   </tr>
                </thead>
                <tbody>
                   @for (asset of filteredAssets(); track asset.id) {
                      <tr class="bg-white border-b border-gray-50 hover:bg-gray-50 transition-colors">
                         <td class="px-6 py-4 font-medium text-gray-900">{{ asset.id }}</td>
                         <td class="px-6 py-4 flex items-center space-x-2">
                             @if (asset.type === 'Laptop') { <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> }
                             @else if (asset.type === 'Desktop') { <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> }
                             @else if (asset.type === 'Printer') { <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg> }
                             @else { <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
                             <span>{{ asset.name }}</span>
                         </td>
                         <td class="px-6 py-4">
                            <span class="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded border border-gray-200">{{ asset.type }}</span>
                         </td>
                         <td class="px-6 py-4 font-mono text-xs">{{ asset.serialNumber }}</td>
                         <td class="px-6 py-4">{{ asset.assignedTo?.name || '—' }}</td>
                         <td class="px-6 py-4">{{ asset.assignedTo?.department || '—' }}</td>
                         <td class="px-6 py-4">
                            @if (asset.status === 'Assigned') {
                                <span class="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded border border-purple-200">Assigned</span>
                            } @else if (asset.status === 'Available') {
                                <span class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded border border-green-200">Available</span>
                            } @else {
                                <span class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded border border-red-200">{{asset.status}}</span>
                            }
                         </td>
                         <td class="px-6 py-4 text-right flex justify-end space-x-2">
                             <button (click)="openViewModal(asset)" class="text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-md text-xs font-medium transition-colors border border-blue-200">
                                View
                             </button>

                            @if (asset.status === 'Assigned') {
                                <button (click)="itam.unassignAsset(asset.id)" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md text-xs font-medium transition-colors border border-red-200">
                                    Unassign
                                </button>
                            } @else if (asset.status === 'Available') {
                                <a href="#/assignment" class="text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100 px-3 py-1 rounded-md text-xs font-medium transition-colors border border-green-200">
                                    Assign
                                </a>
                            }
                         </td>
                      </tr>
                   } @empty {
                       <tr>
                          <td colspan="8" class="px-6 py-10 text-center text-gray-400">No assets found matching your criteria.</td>
                       </tr>
                   }
                </tbody>
             </table>
          </div>
       </div>

       <!-- Detailed View Modal -->
       @if (selectedAssetForView()) {
           <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
             <div class="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-[fadeIn_0.2s_ease-out]">
                <!-- Modal Header -->
                <div class="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-100 flex justify-between items-start">
                    <div class="flex items-center space-x-4">
                        <div class="w-16 h-16 rounded-xl bg-green-50 flex items-center justify-center text-green-600 border border-green-100 shadow-sm">
                           @let asset = selectedAssetForView();
                            @if (asset?.type === 'Laptop') { <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> }
                            @else { <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
                        </div>
                        <div>
                            <h2 class="text-2xl font-bold text-gray-800">{{ selectedAssetForView()?.name }}</h2>
                            <div class="flex items-center space-x-2 mt-1">
                                <span class="bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-0.5 rounded">{{ selectedAssetForView()?.type }}</span>
                                <span class="text-gray-400 text-sm">•</span>
                                <span class="text-gray-500 text-sm font-mono">{{ selectedAssetForView()?.serialNumber }}</span>
                            </div>
                        </div>
                    </div>
                    <button (click)="closeViewModal()" class="text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-full p-2 transition-colors">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <div class="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Left Column: Details & Depreciation -->
                    <div class="lg:col-span-2 space-y-8">
                        <!-- Depreciation Card -->
                        <div class="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 flex items-center">
                                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Financial Overview
                            </h3>
                            @let financials = getFinancials();
                            @if (financials) {
                                <div class="grid grid-cols-2 gap-4 mb-6">
                                    <div>
                                        <p class="text-xs text-gray-400">Purchase Date</p>
                                        <p class="text-sm font-semibold text-gray-800">{{ financials.purchaseDate | date:'mediumDate' }}</p>
                                    </div>
                                    <div>
                                        <p class="text-xs text-gray-400">Original Cost</p>
                                        <p class="text-sm font-semibold text-gray-800">{{ financials.originalValue | currency }}</p>
                                    </div>
                                    <div>
                                        <p class="text-xs text-gray-400">Current Value (Est.)</p>
                                        <p class="text-lg font-bold text-green-600">{{ financials.currentValue | currency }}</p>
                                    </div>
                                    <div>
                                        <p class="text-xs text-gray-400">Depreciation</p>
                                        <p class="text-sm font-semibold text-red-500">-{{ (financials.originalValue - financials.currentValue) | currency }}</p>
                                    </div>
                                </div>
                                
                                <!-- Depreciation Bar -->
                                <div class="relative pt-1">
                                    <div class="flex mb-2 items-center justify-between">
                                        <div><span class="text-xs font-semibold inline-block text-gray-600">Value Remaining</span></div>
                                        <div class="text-right"><span class="text-xs font-semibold inline-block text-gray-600">{{ financials.percentageLeft }}%</span></div>
                                    </div>
                                    <div class="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-100">
                                        <div [style.width.%]="financials.percentageLeft" class="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-500 transition-all duration-500"></div>
                                    </div>
                                    <p class="text-xs text-gray-400 italic text-center">Based on 4-year straight-line depreciation</p>
                                </div>
                            } @else {
                                <div class="p-4 bg-gray-50 rounded text-center text-sm text-gray-500">
                                    No financial data recorded for this asset.
                                </div>
                            }
                        </div>

                        <!-- General Details -->
                        <div class="grid grid-cols-2 gap-y-4 text-sm">
                             <div>
                                <span class="block text-gray-400 text-xs">Manufacturer</span>
                                <span class="font-medium text-gray-700">{{ selectedAssetForView()?.manufacturer || 'N/A' }}</span>
                             </div>
                             <div>
                                <span class="block text-gray-400 text-xs">Model</span>
                                <span class="font-medium text-gray-700">{{ selectedAssetForView()?.model || 'N/A' }}</span>
                             </div>
                             <div>
                                <span class="block text-gray-400 text-xs">Current Status</span>
                                <span class="px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-700">{{ selectedAssetForView()?.status }}</span>
                             </div>
                             <div>
                                <span class="block text-gray-400 text-xs">Location</span>
                                <span class="font-medium text-gray-700">{{ selectedAssetForView()?.location }}</span>
                             </div>
                             <div class="col-span-2">
                                <span class="block text-gray-400 text-xs">Notes</span>
                                <p class="text-gray-600 bg-gray-50 p-3 rounded mt-1 text-xs">{{ selectedAssetForView()?.notes || 'No notes available.' }}</p>
                             </div>
                        </div>
                    </div>

                    <!-- Right Column: Audit Trail -->
                    <div class="border-l border-gray-100 pl-8">
                        <h3 class="text-sm font-bold text-gray-500 uppercase tracking-wide mb-6">Audit History</h3>
                        
                        <div class="relative border-l-2 border-gray-200 ml-3 space-y-8">
                            @for (log of assetHistory(); track log.date) {
                                <div class="relative pl-6">
                                    <!-- Dot -->
                                    <div class="absolute -left-[9px] top-0 w-4 h-4 bg-white border-2 border-gray-300 rounded-full"></div>
                                    
                                    <div class="flex flex-col">
                                        <span class="text-xs text-gray-400 font-mono mb-1">{{ log.date | date:'medium' }}</span>
                                        <span class="text-sm font-bold text-gray-800">{{ log.action }}</span>
                                        <p class="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded">{{ log.details }}</p>
                                    </div>
                                </div>
                            } @empty {
                                <p class="text-sm text-gray-400 italic pl-6">No history found.</p>
                            }
                        </div>
                    </div>
                </div>
             </div>
           </div>
       }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InventoryManagementComponent {
  itam = inject(ItamService);
  
  activeTab = signal<'all' | 'assigned' | 'unassigned'>('all');
  searchQuery = signal('');
  filterType = signal('All');

  // Modal State
  selectedAssetForView = signal<Asset | null>(null);

  filteredAssets = computed(() => {
    let assets = this.itam.assets();

    // Filter by Tab
    if (this.activeTab() === 'assigned') {
        assets = assets.filter(a => a.status === 'Assigned');
    } else if (this.activeTab() === 'unassigned') {
        assets = assets.filter(a => a.status === 'Available');
    }

    // Filter by Type
    if (this.filterType() !== 'All') {
        assets = assets.filter(a => a.type === this.filterType());
    }

    // Filter by Search
    const q = this.searchQuery().toLowerCase();
    if (q) {
        assets = assets.filter(a => 
            a.name.toLowerCase().includes(q) || 
            a.serialNumber.toLowerCase().includes(q) ||
            a.id.toLowerCase().includes(q) ||
            (a.assignedTo?.name.toLowerCase().includes(q) ?? false)
        );
    }

    return assets;
  });

  // Computed History for selected asset
  assetHistory = computed(() => {
    const asset = this.selectedAssetForView();
    if (!asset) return [];
    return this.itam.history().filter(h => h.assetId === asset.id);
  });

  setTab(tab: 'all' | 'assigned' | 'unassigned') {
    this.activeTab.set(tab);
  }

  openViewModal(asset: Asset) {
      this.selectedAssetForView.set(asset);
  }

  closeViewModal() {
      this.selectedAssetForView.set(null);
  }

  getFinancials() {
      const asset = this.selectedAssetForView();
      if (!asset || !asset.purchaseValue || !asset.purchaseDate) return null;

      const purchaseDate = new Date(asset.purchaseDate);
      const originalValue = asset.purchaseValue;
      const today = new Date();
      
      // Calculate age in months
      const ageInMonths = (today.getFullYear() - purchaseDate.getFullYear()) * 12 + (today.getMonth() - purchaseDate.getMonth());
      
      // 4 Year (48 Month) Depreciation Life
      const totalLifeMonths = 48;
      
      let currentValue = originalValue * (1 - (ageInMonths / totalLifeMonths));
      if (currentValue < 0) currentValue = 0;

      const percentageLeft = Math.round((currentValue / originalValue) * 100);

      return {
          purchaseDate,
          originalValue,
          currentValue,
          percentageLeft: percentageLeft < 0 ? 0 : percentageLeft
      };
  }
}