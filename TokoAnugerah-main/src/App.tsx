/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  MaterialItem, 
  Employee, 
  AttendanceRecord, 
  StockLog, 
  AttendanceStatus 
} from './types';
import { 
  INITIAL_MATERIALS, 
  INITIAL_EMPLOYEES, 
  INITIAL_ATTENDANCE, 
  INITIAL_STOCK_LOGS,
  getTodayDateString 
} from './data';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Employees from './components/Employees';
import Logs from './components/Logs';
import Login from './components/Login';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  FileText, 
  HardHat, 
  CalendarCheck, 
  LogOut, 
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

// Safe LocalStorage Helper to prevent SecurityError in sandboxed iframe environment
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (err) {
      console.warn(`Gagal membaca ${key} dari localStorage:`, err);
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (err) {
      console.warn(`Gagal menyimpan ${key} ke localStorage:`, err);
    }
  }
};

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [filterLowStockInitially, setFilterLowStockInitially] = useState<boolean>(false);

  // States with safe initial lazy loaders
  const [materials, setMaterials] = useState<MaterialItem[]>(() => {
    const saved = safeLocalStorage.getItem('toko_anugerah_materials');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.error('Data bahan bangunan rusak, menyetel ulang ke default:', err);
      }
    }
    return INITIAL_MATERIALS;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = safeLocalStorage.getItem('toko_anugerah_employees');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.error('Data karyawan rusak, menyetel ulang ke default:', err);
      }
    }
    return INITIAL_EMPLOYEES;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = safeLocalStorage.getItem('toko_anugerah_attendance');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.error('Data absensi rusak, menyetel ulang ke default:', err);
      }
    }
    return INITIAL_ATTENDANCE;
  });

  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => {
    const saved = safeLocalStorage.getItem('toko_anugerah_stockLogs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.error('Data logs rusak, menyetel ulang ke default:', err);
      }
    }
    return INITIAL_STOCK_LOGS;
  });

  // Login status state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return safeLocalStorage.getItem('toko_anugerah_logged_in') === 'true';
  });

  const handleLogin = () => {
    setIsLoggedIn(true);
    safeLocalStorage.setItem('toko_anugerah_logged_in', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    safeLocalStorage.setItem('toko_anugerah_logged_in', 'false');
  };

  // Initial Sync to write the defaults on load if they do not exist
  useEffect(() => {
    if (!safeLocalStorage.getItem('toko_anugerah_materials')) {
      safeLocalStorage.setItem('toko_anugerah_materials', JSON.stringify(INITIAL_MATERIALS));
    }
    if (!safeLocalStorage.getItem('toko_anugerah_employees')) {
      safeLocalStorage.setItem('toko_anugerah_employees', JSON.stringify(INITIAL_EMPLOYEES));
    }
    if (!safeLocalStorage.getItem('toko_anugerah_attendance')) {
      safeLocalStorage.setItem('toko_anugerah_attendance', JSON.stringify(INITIAL_ATTENDANCE));
    }
    if (!safeLocalStorage.getItem('toko_anugerah_stockLogs')) {
      safeLocalStorage.setItem('toko_anugerah_stockLogs', JSON.stringify(INITIAL_STOCK_LOGS));
    }
  }, []);

  // Synchronizers
  const saveMaterials = (newMats: MaterialItem[]) => {
    setMaterials(newMats);
    safeLocalStorage.setItem('toko_anugerah_materials', JSON.stringify(newMats));
  };

  const saveEmployees = (newEmps: Employee[]) => {
    setEmployees(newEmps);
    safeLocalStorage.setItem('toko_anugerah_employees', JSON.stringify(newEmps));
  };

  const saveAttendance = (newAtt: AttendanceRecord[]) => {
    setAttendance(newAtt);
    safeLocalStorage.setItem('toko_anugerah_attendance', JSON.stringify(newAtt));
  };

  const saveLogs = (newLogs: StockLog[]) => {
    setStockLogs(newLogs);
    safeLocalStorage.setItem('toko_anugerah_stockLogs', JSON.stringify(newLogs));
  };

  // ----- ACTIONS: MATERIAL CRUD -----
  const handleAddMaterial = (newItem: Omit<MaterialItem, 'id'>) => {
    const id = 'mat-' + Math.floor(10000 + Math.random() * 90000);
    const added: MaterialItem = { ...newItem, id };
    const updated = [added, ...materials];
    saveMaterials(updated);

    // Record Log for initial creation
    const log: StockLog = {
      id: 'log-' + Math.floor(10000 + Math.random() * 90000),
      materialId: id,
      materialName: newItem.name,
      type: 'Masuk',
      quantity: newItem.stock,
      prevStock: 0,
      newStock: newItem.stock,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user: 'Admin Toko',
      notes: `Menambahkan material baru dan menyetel stok awal`
    };
    saveLogs([log, ...stockLogs]);
  };

  const handleEditMaterial = (editedItem: MaterialItem) => {
    const original = materials.find(m => m.id === editedItem.id);
    if (!original) return;

    const updated = materials.map(m => m.id === editedItem.id ? editedItem : m);
    saveMaterials(updated);

    // If stock changed, we should trigger a stock log. But editing detail is registered as 'Penyesuaian' log.
    if (original.name !== editedItem.name || original.minStock !== editedItem.minStock || original.price !== editedItem.price) {
      const log: StockLog = {
        id: 'log-' + Math.floor(10000 + Math.random() * 90000),
        materialId: editedItem.id,
        materialName: editedItem.name,
        type: 'Penyesuaian',
        quantity: 0,
        prevStock: original.stock,
        newStock: original.stock,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        user: 'Admin Gudang',
        notes: `Mengubah data detail spesifikasi material`
      };
      saveLogs([log, ...stockLogs]);
    }
  };

  const handleDeleteMaterial = (id: string) => {
    const target = materials.find(m => m.id === id);
    if (!target) return;

    const updated = materials.filter(m => m.id !== id);
    saveMaterials(updated);

    const log: StockLog = {
      id: 'log-' + Math.floor(10000 + Math.random() * 90000),
      materialId: id,
      materialName: target.name,
      type: 'Keluar',
      quantity: -target.stock,
      prevStock: target.stock,
      newStock: 0,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user: 'Admin Toko',
      notes: `Material dihapus permanen dari sistem oleh admin`
    };
    saveLogs([log, ...stockLogs]);
  };

  // ----- ACTIONS: QUICK INVENTORY MUTATION -----
  const handleUpdateStock = (
    id: string, 
    type: 'Masuk' | 'Keluar', 
    qty: number, 
    note: string, 
    PIC: string
  ) => {
    const material = materials.find(m => m.id === id);
    if (!material) return;

    const prevStock = material.stock;
    const change = type === 'Masuk' ? qty : -qty;
    const newStock = prevStock + change;

    // Check boundary
    if (newStock < 0) {
      console.warn(`Stok tidak boleh bernilai negatif`);
      return;
    }

    // 1. Update material stock value
    const updatedMaterials = materials.map(m => 
      m.id === id ? { ...m, stock: newStock } : m
    );
    saveMaterials(updatedMaterials);

    // 2. Add mutation log trace
    const log: StockLog = {
      id: 'log-' + Math.floor(10000 + Math.random() * 90000),
      materialId: id,
      materialName: material.name,
      type: type === 'Masuk' ? 'Masuk' : 'Keluar',
      quantity: change,
      prevStock,
      newStock,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user: PIC || 'Admin Gudang',
      notes: note
    };
    saveLogs([log, ...stockLogs]);
  };

  // ----- ACTIONS: EMPLOYEE ROSTER CRUD -----
  const handleAddEmployee = (newEmp: Omit<Employee, 'id'>) => {
    const id = 'emp-' + Math.floor(10000 + Math.random() * 90000);
    const added: Employee = { ...newEmp, id };
    saveEmployees([added, ...employees]);
  };

  const handleEditEmployee = (editedEmp: Employee) => {
    const updated = employees.map(e => e.id === editedEmp.id ? editedEmp : e);
    saveEmployees(updated);
  };

  const handleDeleteEmployee = (id: string) => {
    const updated = employees.filter(e => e.id !== id);
    saveEmployees(updated);
  };

  // ----- ACTIONS: EMPLOYEE REAL-TIME ATTENDANCE WRITER -----
  const handleRecordAttendance = (
    empId: string, 
    status: AttendanceStatus, 
    notes: string, 
    time?: string
  ) => {
    const today = getTodayDateString();
    
    // Find if custom record is already created for today
    const existingRecIdx = attendance.findIndex(a => a.employeeId === empId && a.date === today);

    let updatedAttendance = [...attendance];
    const timestampStr = time || new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    if (existingRecIdx > -1) {
      // Edit existing
      const original = updatedAttendance[existingRecIdx];
      updatedAttendance[existingRecIdx] = {
        ...original,
        status,
        checkIn: status === 'Hadir' ? original.checkIn || timestampStr : undefined,
        checkOut: status === 'Hadir' && original.checkIn ? timestampStr : original.checkOut,
        notes: notes || original.notes
      };
    } else {
      // Create new
      const newRec: AttendanceRecord = {
        id: 'att-' + Math.floor(10000 + Math.random() * 90000),
        employeeId: empId,
        date: today,
        status,
        checkIn: status === 'Hadir' ? timestampStr : undefined,
        notes: notes || `Mencatatkan kehadiran harian ${status}`
      };
      updatedAttendance.unshift(newRec);
    }

    saveAttendance(updatedAttendance);
  };

  const handleImportDatabase = (imported: { materials: MaterialItem[]; employees: Employee[]; attendance: AttendanceRecord[]; stockLogs: StockLog[] }) => {
    saveMaterials(imported.materials);
    saveEmployees(imported.employees);
    saveAttendance(imported.attendance);
    saveLogs(imported.stockLogs);
  };

  const handleClearLogs = () => {
    saveLogs([]);
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 antialiased text-slate-800">
      
      {/* Dynamic Global Notification Alert Bar */}
      {materials.some(m => m.stock <= m.minStock) && (
        <div id="low-stock-global-alert" className="bg-amber-600 text-white py-2 px-4 shadow-sm flex items-center justify-between text-xs font-semibold gap-2">
          <span className="flex items-center gap-1.5 justify-center mx-auto text-center">
            <AlertTriangle size={15} className="animate-bounce shrink-0" />
            Pemberitahuan Sistem: Terdapat <b>{materials.filter(m => m.stock <= m.minStock).length}</b> bahan bangunan dengan stok kritis di bawah batas minimum gudang. Mohon segera lakukan pemesanan ulang restock!
          </span>
        </div>
      )}

      {/* Main Structural Topbar Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div id="brand-launcher-box" className="p-2 bg-slate-900 text-amber-500 rounded-lg">
              <HardHat size={22} className="animate-pulse" />
            </div>
            <div>
              <h1 id="app-title-header" className="text-md sm:text-lg font-black tracking-tight text-slate-900 uppercase">Toko Anugerah</h1>
              <span className="text-[10px] text-slate-400 block font-bold tracking-wider -mt-1 font-mono">STOK & karyawan hub</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {/* Employee quick indicator badge & Logout */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-extrabold font-mono text-xs border border-white shadow-xs">
                  AN
                </div>
                <div className="hidden md:block">
                  <p className="font-bold text-[11px] text-slate-800">Admin Toko</p>
                  <p className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5">● Online</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar dari Aplikasi"
                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-rose-100 flex items-center justify-center"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary view tabs line */}
      <div className="bg-white border-b border-slate-200/50 sticky top-16 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex scrollbar-none overflow-x-auto">
          <nav className="flex space-x-6 py-1">
            <button
              id="tab-dashboard-selector"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 py-3 text-xs font-black border-b-2 transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'border-indigo-600 text-indigo-700' 
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard size={16} />
              Beranda & Monitoring
            </button>

            <button
              id="tab-material-selector"
              onClick={() => { setActiveTab('material'); setFilterLowStockInitially(false); }}
              className={`flex items-center gap-1.5 py-3 text-xs font-black border-b-2 transition-all cursor-pointer ${
                activeTab === 'material' 
                  ? 'border-indigo-600 text-indigo-700' 
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Package size={16} />
              Kelola Stok Barang
            </button>

            <button
              id="tab-employees-selector"
              onClick={() => setActiveTab('employees')}
              className={`flex items-center gap-1.5 py-3 text-xs font-black border-b-2 transition-all cursor-pointer ${
                activeTab === 'employees' 
                  ? 'border-indigo-600 text-indigo-700' 
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Users size={16} />
              Staf & Absensi Real-Time
            </button>

            <button
              id="tab-logs-selector"
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-1.5 py-3 text-xs font-black border-b-2 transition-all cursor-pointer ${
                activeTab === 'logs' 
                  ? 'border-indigo-600 text-indigo-700' 
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <FileText size={16} />
              Histori Mutasi & Backup
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content Render Layout Frame with animations */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="focus:outline-hidden"
          >
            {activeTab === 'dashboard' && (
              <Dashboard
                materials={materials}
                employees={employees}
                attendance={attendance}
                logs={stockLogs}
                onUpdateStock={handleUpdateStock}
                onRecordAttendance={handleRecordAttendance}
                setActiveTab={setActiveTab}
                setFilterLowStock={setFilterLowStockInitially}
              />
            )}

            {activeTab === 'material' && (
              <Inventory
                materials={materials}
                onAddMaterial={handleAddMaterial}
                onEditMaterial={handleEditMaterial}
                onDeleteMaterial={handleDeleteMaterial}
                onUpdateStock={handleUpdateStock}
                filterLowStockInitially={filterLowStockInitially}
                setFilterLowStockInitially={setFilterLowStockInitially}
              />
            )}

            {activeTab === 'employees' && (
              <Employees
                employees={employees}
                attendance={attendance}
                onAddEmployee={handleAddEmployee}
                onEditEmployee={handleEditEmployee}
                onDeleteEmployee={handleDeleteEmployee}
                onRecordAttendance={handleRecordAttendance}
              />
            )}

            {activeTab === 'logs' && (
              <Logs
                logs={stockLogs}
                attendanceHistory={attendance}
                employees={employees}
                materials={materials}
                onImportData={handleImportDatabase}
                onClearLogs={handleClearLogs}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Professional Dashboard Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p id="footer-copyright-line">
            © 2026 Admin Toko Anugerah. Sistem Manajemen Stok Bahan Bangunan & Absensi Pegawai. Semua data tersinkronisasi offline di browser Anda.
          </p>
          <div className="flex gap-4">
            <span className="font-semibold text-slate-500">Versi Portal: v1.8.4</span>
            <span className="text-slate-300">|</span>
            <span className="text-indigo-500 flex items-center gap-0.5 hover:underline select-none">
              Dukungan Teknis <ExternalLink size={12} />
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}

