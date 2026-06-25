export interface MaterialItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  stock: number;
  minStock: number;
  unit: string;
  price: number;
  location: string; // e.g. Rak A1, Area Pasir, etc.
}

export interface Employee {
  id: string;
  name: string;
  role: 'Admin' | 'Sales' | 'Kasir' | 'Staf Gudang' | 'Sopir' | 'Kernet';
  phone: string;
  status: 'Aktif' | 'Nonaktif';
  joinDate: string;
}

export type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpa' | 'Belum Presensi';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
  notes?: string;
}

export interface StockLog {
  id: string;
  materialId: string;
  materialName: string;
  type: 'Masuk' | 'Keluar' | 'Penyesuaian';
  quantity: number;
  prevStock: number;
  newStock: number;
  timestamp: string;
  user: string; // PIC
  notes: string;
}

export interface AppState {
  materials: MaterialItem[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  stockLogs: StockLog[];
}
