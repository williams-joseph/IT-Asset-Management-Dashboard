import { Injectable, signal, computed, effect } from '@angular/core';

export interface Asset {
  id: string;
  name: string;
  type: 'Laptop' | 'Desktop' | 'Monitor' | 'Printer' | 'Mobile';
  serialNumber: string;
  model: string;
  manufacturer: string;
  status: 'Available' | 'Assigned' | 'Maintenance' | 'Broken';
  assignedTo?: {
    name: string;
    staffId: string;
    department: string;
    email: string;
    assignedDate: Date;
  } | null;
  location: string;
  notes?: string;
  image?: string;
  // New Financial Fields
  purchaseDate?: Date;
  purchaseValue?: number;
}

export interface HistoryLog {
  date: Date;
  action: string;
  assetId: string;
  details: string;
}

@Injectable({
  providedIn: 'root'
})
export class ItamService {
  // Mock Initial Data
  private initialAssets: Asset[] = [
    { id: 'AST-001', name: 'Dell Latitude 5520', type: 'Laptop', serialNumber: 'SN789456123', model: 'Latitude 5520', manufacturer: 'Dell', status: 'Assigned', assignedTo: { name: 'John Doe', staffId: 'EMP-001', department: 'Finance', email: 'john@ecowas.int', assignedDate: new Date('2023-01-15') }, location: 'Finance Dept', purchaseDate: new Date('2022-11-10'), purchaseValue: 1200 },
    { id: 'AST-002', name: 'HP ProDesk 600 G6', type: 'Desktop', serialNumber: 'SN123789456', model: 'ProDesk 600', manufacturer: 'HP', status: 'Available', assignedTo: null, location: 'Storage', purchaseDate: new Date('2022-05-20'), purchaseValue: 950 },
    { id: 'AST-003', name: 'Samsung 27-inch Monitor', type: 'Monitor', serialNumber: 'SN456123789', model: 'F27T35', manufacturer: 'Samsung', status: 'Assigned', assignedTo: { name: 'Jane Smith', staffId: 'EMP-002', department: 'HR', email: 'jane@ecowas.int', assignedDate: new Date('2023-03-10') }, location: 'HR Office', purchaseDate: new Date('2023-01-05'), purchaseValue: 250 },
    { id: 'AST-004', name: 'HP LaserJet Pro M404dn', type: 'Printer', serialNumber: 'SN321654987', model: 'M404dn', manufacturer: 'HP', status: 'Available', assignedTo: null, location: 'Conference Room A', purchaseDate: new Date('2021-08-15'), purchaseValue: 400 },
    { id: 'AST-005', name: 'Lenovo ThinkPad X1', type: 'Laptop', serialNumber: 'SN654987321', model: 'X1 Carbon', manufacturer: 'Lenovo', status: 'Assigned', assignedTo: { name: 'Michael Brown', staffId: 'EMP-003', department: 'IT', email: 'mike@ecowas.int', assignedDate: new Date('2023-06-20') }, location: 'IT Dept', purchaseDate: new Date('2023-05-01'), purchaseValue: 1800 },
    { id: 'AST-006', name: 'iPhone 14 Pro', type: 'Mobile', serialNumber: 'SN987321654', model: '14 Pro', manufacturer: 'Apple', status: 'Available', assignedTo: null, location: 'Storage', purchaseDate: new Date('2023-09-15'), purchaseValue: 999 },
    { id: 'AST-007', name: 'MacBook Pro 16-inch', type: 'Laptop', serialNumber: 'SN741852963', model: 'MacBook Pro', manufacturer: 'Apple', status: 'Assigned', assignedTo: { name: 'Sarah Johnson', staffId: 'EMP-004', department: 'Legal', email: 'sarah@ecowas.int', assignedDate: new Date('2023-01-20') }, location: 'Legal Dept', purchaseDate: new Date('2023-01-20'), purchaseValue: 2400 },
    { id: 'AST-008', name: 'Dell UltraSharp U2720Q', type: 'Monitor', serialNumber: 'SN852963741', model: 'U2720Q', manufacturer: 'Dell', status: 'Available', assignedTo: null, location: 'Storage', purchaseDate: new Date('2022-12-10'), purchaseValue: 450 },
  ];

  assets = signal<Asset[]>(this.initialAssets);
  history = signal<HistoryLog[]>([]);

  // Computed signals for dashboard
  totalAssets = computed(() => this.assets().length);
  assignedAssets = computed(() => this.assets().filter(a => a.status === 'Assigned').length);
  availableAssets = computed(() => this.assets().filter(a => a.status === 'Available').length);
  assetTypesCount = computed(() => new Set(this.assets().map(a => a.type)).size);
  
  laptopsCount = computed(() => this.assets().filter(a => a.type === 'Laptop').length);
  desktopsCount = computed(() => this.assets().filter(a => a.type === 'Desktop').length);
  monitorsCount = computed(() => this.assets().filter(a => a.type === 'Monitor').length);
  printersCount = computed(() => this.assets().filter(a => a.type === 'Printer').length);
  mobileCount = computed(() => this.assets().filter(a => a.type === 'Mobile').length);

  constructor() {
    this.loadFromStorage();

    effect(() => {
        this.saveToStorage();
    });
  }

  // Helper to safely parse JSON and handle invalid strings like "undefined"
  private safeParse(key: string): any {
    try {
      const item = localStorage.getItem(key);
      if (!item || item === 'undefined' || item === 'null') {
          return null;
      }
      return JSON.parse(item);
    } catch (e) {
      console.warn(`Error parsing ${key} from localStorage, clearing corrupted data.`, e);
      localStorage.removeItem(key);
      return null;
    }
  }

  private loadFromStorage() {
      // Assets
      const storedAssets = this.safeParse('ecowas_itam_assets');
      
      if (Array.isArray(storedAssets) && storedAssets.length > 0) {
          // Revive dates
          storedAssets.forEach((asset: any) => {
              if (asset.assignedTo?.assignedDate) {
                  asset.assignedTo.assignedDate = new Date(asset.assignedTo.assignedDate);
              }
              if (asset.purchaseDate) {
                  asset.purchaseDate = new Date(asset.purchaseDate);
              }
          });
          this.assets.set(storedAssets);
      } else {
          // If storedAssets is null (not found/corrupt) or empty array, we can use initial.
          // However, if it's explicitly an empty array [], we might want to respect that (user deleted all assets).
          // But for this demo context, if it's null, we restore defaults.
          if (storedAssets === null) {
             this.assets.set(this.initialAssets);
          } else {
             this.assets.set(storedAssets);
          }
      }

      // History
      const storedHistory = this.safeParse('ecowas_itam_history');
      if (Array.isArray(storedHistory)) {
          // Revive dates
          storedHistory.forEach((log: any) => {
              if (log.date) {
                  log.date = new Date(log.date);
              }
          });
          this.history.set(storedHistory);
      }
  }

  private saveToStorage() {
      try {
          // Guard against undefined signals
          const assets = this.assets() || [];
          localStorage.setItem('ecowas_itam_assets', JSON.stringify(assets));
          
          const history = this.history() || [];
          localStorage.setItem('ecowas_itam_history', JSON.stringify(history));
      } catch (e) {
          console.error('Failed to save to local storage', e);
      }
  }

  addAsset(asset: Asset) {
    this.assets.update(list => [...list, asset]);
    this.logHistory(asset.id, 'Registered', 'Asset added to system');
  }

  // CORE BUSINESS LOGIC: Assign Asset
  assignAsset(assetId: string, staff: { name: string, staffId: string, department: string, role: string, email: string }) {
    const asset = this.assets().find(a => a.id === assetId);
    if (!asset) throw new Error('Asset not found');
    if (asset.status !== 'Available') throw new Error('Asset is not available');

    // Rule: Staff cannot hold more than one active asset type
    const staffExistingAssets = this.assets().filter(a => 
      a.assignedTo?.staffId === staff.staffId && 
      a.type === asset.type &&
      a.status === 'Assigned'
    );

    if (staffExistingAssets.length > 0) {
      throw new Error(`Staff Member ${staff.name} already has an active ${asset.type} assigned.`);
    }

    this.assets.update(list => list.map(a => {
      if (a.id === assetId) {
        return {
          ...a,
          status: 'Assigned',
          assignedTo: {
            ...staff,
            assignedDate: new Date()
          }
        };
      }
      return a;
    }));

    this.logHistory(assetId, 'Assigned', `Assigned to ${staff.name} (${staff.staffId})`);
  }

  unassignAsset(assetId: string) {
    const asset = this.assets().find(a => a.id === assetId);
    if (!asset) return;

    this.assets.update(list => list.map(a => {
      if (a.id === assetId) {
        return {
          ...a,
          status: 'Available',
          assignedTo: null
        };
      }
      return a;
    }));

    this.logHistory(assetId, 'Unassigned', `Returned from previous holder`);
  }

  private logHistory(assetId: string, action: string, details: string) {
    this.history.update(h => [{
      date: new Date(),
      assetId,
      action,
      details
    }, ...h]);
  }
}