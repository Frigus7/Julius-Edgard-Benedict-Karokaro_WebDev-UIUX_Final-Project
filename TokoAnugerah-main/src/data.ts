import { MaterialItem, Employee, AttendanceRecord, StockLog } from './types';

export const INITIAL_MATERIALS: MaterialItem[] = [
  { id: 'mat-1', name: 'Semen Gresik 40kg', category: 'Semen & Pasir', sku: 'SEM-GRS-40', stock: 120, minStock: 30, unit: 'Zak', price: 65000, location: 'Gudang Utama - Rak A' },
  { id: 'mat-2', name: 'Semen Tiga Roda 40kg', category: 'Semen & Pasir', sku: 'SEM-3RD-40', stock: 85, minStock: 30, unit: 'Zak', price: 67000, location: 'Gudang Utama - Rak A' },
  { id: 'mat-3', name: 'Pasir Lumajang Super', category: 'Semen & Pasir', sku: 'PSR-LMJ-COL', stock: 8, minStock: 5, unit: 'Colt', price: 750000, location: 'Area Terbuka Belakang' },
  { id: 'mat-4', name: 'Besi Beton 8mm SNI', category: 'Besi & Baja', sku: 'BSI-BTN-08', stock: 240, minStock: 50, unit: 'Batang', price: 48000, location: 'Rak Besi B1' },
  { id: 'mat-5', name: 'Besi Beton 10mm SNI', category: 'Besi & Baja', sku: 'BSI-BTN-10', stock: 15, minStock: 50, unit: 'Batang', price: 72000, location: 'Rak Besi B1' }, // Low stock
  { id: 'mat-6', name: 'Bata Ringan Hebel (7.5cm)', category: 'Bata & Semen', sku: 'BTA-HBL-75', stock: 18, minStock: 5, unit: 'Kubik', price: 620000, location: 'Gudang B' },
  { id: 'mat-7', name: 'Bata Merah Press', category: 'Bata & Semen', sku: 'BTA-MRH-PRS', stock: 4500, minStock: 1000, unit: 'Pcs', price: 850, location: 'Area Terbuka Kiri' },
  { id: 'mat-8', name: 'Pipa PVC Rucika D 3 Inch', category: 'Pipa & Sanitasi', sku: 'PIP-RCA-3D', stock: 65, minStock: 20, unit: 'Batang', price: 115000, location: 'Rak Gantung C' },
  { id: 'mat-9', name: 'Pipa PVC Rucika D 4 Inch', category: 'Pipa & Sanitasi', sku: 'PIP-RCA-4D', stock: 4, minStock: 15, unit: 'Batang', price: 175000, location: 'Rak Gantung C' }, // Low stock
  { id: 'mat-10', name: 'Cat Tembok Nippon Paint Weatherbond Putih 20L', category: 'Cat & Kimia', sku: 'CAT-NPW-WHT', stock: 12, minStock: 4, unit: 'Pail', price: 1450000, location: 'Rak Cat Utama' },
  { id: 'mat-11', name: 'Thinner Impala 1 Liter', category: 'Cat & Kimia', sku: 'CAT-THN-IMP', stock: 45, minStock: 15, unit: 'Kaleng', price: 28000, location: 'Rak Kimia' },
  { id: 'mat-12', name: 'Sekop Pasir gagang Besi', category: 'Alat & Perkakas', sku: 'ALT-SKP-BSI', stock: 25, minStock: 10, unit: 'Pcs', price: 85000, location: 'Rak Perkakas D' },
  { id: 'mat-13', name: 'Sendor Semen Stainless Besar', category: 'Alat & Perkakas', sku: 'ALT-SDS-STN', stock: 50, minStock: 15, unit: 'Pcs', price: 18000, location: 'Rak Perkakas D' },
  { id: 'mat-14', name: 'Kawat Ikat Beton (Kawat Bendrat)', category: 'Besi & Baja', sku: 'BSI-KWT-BND', stock: 3, minStock: 10, unit: 'Roll', price: 32000, location: 'Rak Besi B2' }, // Low stock
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'Budi Santoso', role: 'Staf Gudang', phone: '0812-3456-7890', status: 'Aktif', joinDate: '2023-01-15' },
  { id: 'emp-2', name: 'Siti Rahma', role: 'Kasir', phone: '0813-9876-5432', status: 'Aktif', joinDate: '2023-03-20' },
  { id: 'emp-3', name: 'Joni Wijaya', role: 'Sopir', phone: '0821-4455-6677', status: 'Aktif', joinDate: '2023-06-10' },
  { id: 'emp-4', name: 'Andi Pratama', role: 'Staf Gudang', phone: '0857-1122-3344', status: 'Aktif', joinDate: '2024-02-01' },
  { id: 'emp-5', name: 'Hendra Kurniawan', role: 'Sales', phone: '0819-8899-0011', status: 'Aktif', joinDate: '2024-05-15' },
  { id: 'emp-6', name: 'Dedi Suhendar', role: 'Kernet', phone: '0877-5566-7788', status: 'Aktif', joinDate: '2024-07-10' },
];

export const CATEGORIES = [
  'Semua Kategori',
  'Semen & Pasir',
  'Besi & Baja',
  'Bata & Semen',
  'Pipa & Sanitasi',
  'Cat & Kimia',
  'Alat & Perkakas',
];

// Helper to get formatted date string (YYYY-MM-DD) in local timezone
export const getTodayDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = getTodayDateString();

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', employeeId: 'emp-1', date: today, status: 'Hadir', checkIn: '07:45', checkOut: '17:02', notes: 'Masuk pagi tepat waktu' },
  { id: 'att-2', employeeId: 'emp-2', date: today, status: 'Hadir', checkIn: '07:55', notes: 'Kasir stanby' },
  { id: 'att-3', employeeId: 'emp-3', date: today, status: 'Hadir', checkIn: '08:05', notes: 'Mengirim semen ke proyek Citra' },
  { id: 'att-4', employeeId: 'emp-4', date: today, status: 'Sakit', notes: 'Surat dokter terlampir di WA' },
  { id: 'att-5', employeeId: 'emp-5', date: today, status: 'Izin', notes: 'Ada urusan keluarga di kampung' },
  { id: 'att-6', employeeId: 'emp-6', date: today, status: 'Belum Presensi' },
];

export const INITIAL_STOCK_LOGS: StockLog[] = [
  {
    id: 'log-1',
    materialId: 'mat-1',
    materialName: 'Semen Gresik 40kg',
    type: 'Masuk',
    quantity: 50,
    prevStock: 70,
    newStock: 120,
    timestamp: '2026-06-23 08:15',
    user: 'Budi Santoso',
    notes: 'Restock rutin dari distributor PT Semen Indonesia'
  },
  {
    id: 'log-2',
    materialId: 'mat-5',
    materialName: 'Besi Beton 10mm SNI',
    type: 'Keluar',
    quantity: 35,
    prevStock: 50,
    newStock: 15,
    timestamp: '2026-06-23 09:30',
    user: 'Siti Rahma',
    notes: 'Penjualan Nota #88219 (Pak Roni)'
  },
  {
    id: 'log-3',
    materialId: 'mat-9',
    materialName: 'Pipa PVC Rucika D 4 Inch',
    type: 'Keluar',
    quantity: 10,
    prevStock: 14,
    newStock: 4,
    timestamp: '2026-06-23 10:45',
    user: 'Siti Rahma',
    notes: 'Penjualan Nota #88220 (Kontraktor Wahyu)'
  },
  {
    id: 'log-4',
    materialId: 'mat-14',
    materialName: 'Kawat Ikat Beton (Kawat Bendrat)',
    type: 'Penyesuaian',
    quantity: -2,
    prevStock: 5,
    newStock: 3,
    timestamp: '2026-06-23 11:00',
    user: 'Budi Santoso',
    notes: 'Stok opname manual, kawat rusak korosi'
  }
];
