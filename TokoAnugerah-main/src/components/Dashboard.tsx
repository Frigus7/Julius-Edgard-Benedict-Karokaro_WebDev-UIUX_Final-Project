import React, { useState } from 'react';
import { MaterialItem, Employee, AttendanceRecord, StockLog, AttendanceStatus } from '../types';
import { 
  Package, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Plus, 
  TrendingUp, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';
import { CATEGORIES } from '../data';

interface DashboardProps {
  materials: MaterialItem[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  logs: StockLog[];
  onUpdateStock: (id: string, type: 'Masuk' | 'Keluar', qty: number, note: string, PIC: string) => void;
  onRecordAttendance: (empId: string, status: AttendanceStatus, notes: string, time?: string) => void;
  setActiveTab: (tab: string) => void;
  setFilterLowStock: (val: boolean) => void;
}

export default function Dashboard({
  materials,
  employees,
  attendance,
  logs,
  onUpdateStock,
  onRecordAttendance,
  setActiveTab,
  setFilterLowStock
}: DashboardProps) {
  // Quick stock change local state
  const [selectedMatId, setSelectedMatId] = useState('');
  const [quickQty, setQuickQty] = useState<number>(10);
  const [quickType, setQuickType] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [quickPic, setQuickPic] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [stockSuccess, setStockSuccess] = useState('');
  const [stockError, setStockError] = useState('');

  // Quick attendance local state
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [quickStatus, setQuickStatus] = useState<AttendanceStatus>('Hadir');
  const [quickAttNote, setQuickAttNote] = useState('');
  const [attSuccess, setAttSuccess] = useState('');

  // Computations
  const totalItems = materials.length;
  const lowStockItems = materials.filter(m => m.stock <= m.minStock);
  const lowStockCount = lowStockItems.length;

  // Present today
  const activeAttendance = attendance.filter(a => a.status === 'Hadir');
  const presentCount = activeAttendance.length;
  const totalEmployees = employees.filter(e => e.status === 'Aktif').length;

  // Stock categories breakdown counts
  const categoryChartData = CATEGORIES.slice(1).map(cat => {
    const items = materials.filter(m => m.category === cat);
    const totalStock = items.reduce((sum, i) => sum + i.stock, 0);
    return { name: cat, count: items.length, totalStock };
  });

  const handleQuickStock = (e: React.FormEvent) => {
    e.preventDefault();
    setStockError('');
    if (!selectedMatId) return;
    const mat = materials.find(m => m.id === selectedMatId);
    if (!mat) return;
    
    // Check stock if keluar
    if (quickType === 'Keluar' && mat.stock < quickQty) {
      setStockError(`Stok tidak mencukupi! Stok ${mat.name} saat ini hanya ${mat.stock} ${mat.unit}`);
      return;
    }

    const PIC = quickPic || 'Admin Toko';
    const note = quickNote || `Mutasi cepat ${quickType} dari dashboard`;

    onUpdateStock(selectedMatId, quickType, quickQty, note, PIC);
    setStockSuccess(`Berhasil mencatatkan mutasi ${quickType} ${quickQty} ${mat.unit} untuk ${mat.name}!`);
    setStockError('');
    
    // Reset form fields
    setSelectedMatId('');
    setQuickNote('');
    setQuickPic('');
    setTimeout(() => setStockSuccess(''), 4000);
  };

  const handleQuickAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId) return;
    const emp = employees.find(e => e.id === selectedEmpId);
    if (!emp) return;

    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    onRecordAttendance(selectedEmpId, quickStatus, quickAttNote || 'Presensi cepat via dashboard', time);
    
    setAttSuccess(`Presensi ${quickStatus} tercatat untuk ${emp.name}!`);
    setSelectedEmpId('');
    setQuickAttNote('');
    setTimeout(() => setAttSuccess(''), 4000);
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p);
  };

  return (
    <div id="dashboard-section" className="space-y-6">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans tracking-tight">Selamat Datang di Portal Toko Anugerah</h2>
          <p className="text-sm text-slate-500 mt-1">Sistem Pemantauan Stok, Inventarisasi Material Bahan Bangunan, dan Absensi Karyawan Anda.</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-2 rounded-lg text-xs font-mono">
          <Clock size={16} className="text-amber-600 animate-pulse" />
          <span>Sistem Berjalan Stabil</span>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Total Items card */}
        <div 
          id="stat-box-total-items"
          onClick={() => { setActiveTab('material'); setFilterLowStock(false); }}
          className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer relative overflow-hidden group"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Jenis Barang</p>
              <h3 className="text-3xl font-black text-slate-800 font-mono mt-1">{totalItems}</h3>
              <p className="text-xs text-indigo-600 mt-2 flex items-center gap-1 group-hover:underline">
                Kelola Inventaris <ArrowUpRight size={14} />
              </p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
              <Package size={24} />
            </div>
          </div>
          <div className="absolute left-0 bottom-0 h-1 w-full bg-indigo-500"></div>
        </div>

        {/* Low Stock Warn card */}
        <div 
          id="stat-box-low-stock"
          onClick={() => { setActiveTab('material'); setFilterLowStock(true); }}
          className={`p-6 rounded-xl border shadow-xs hover:shadow-md transition-all cursor-pointer relative overflow-hidden group ${
            lowStockCount > 0 ? 'bg-amber-50/40 border-amber-200 text-amber-900' : 'bg-white border-slate-100'
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Stok Menipis / Kritis</p>
              <h3 className={`text-3xl font-black font-mono mt-1 ${lowStockCount > 0 ? 'text-amber-700' : 'text-slate-800'}`}>
                {lowStockCount}
              </h3>
              <p className={`text-xs mt-2 flex items-center gap-1 ${lowStockCount > 0 ? 'text-amber-700 font-medium group-hover:underline' : 'text-slate-500'}`}>
                {lowStockCount > 0 ? 'Perlu Restock Segera!' : 'Semua stok aman'} 
                {lowStockCount > 0 && <AlertTriangle size={14} className="animate-bounce" />}
              </p>
            </div>
            <div className={`p-3 rounded-lg transition-colors ${
              lowStockCount > 0 ? 'bg-amber-100 text-amber-700 group-hover:bg-amber-200' : 'bg-slate-50 text-slate-400'
            }`}>
              <AlertTriangle size={24} />
            </div>
          </div>
          <div className={`absolute left-0 bottom-0 h-1 w-full ${lowStockCount > 0 ? 'bg-amber-500' : 'bg-slate-400'}`}></div>
        </div>

        {/* Present Employees status card */}
        <div 
          id="stat-box-attendance"
          onClick={() => setActiveTab('employees')}
          className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer relative overflow-hidden group"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Kehadiran Hari Ini</p>
              <div className="flex items-baseline gap-1 mt-1">
                <h3 className="text-3xl font-black text-slate-800 font-mono">{presentCount}</h3>
                <span className="text-slate-500 text-sm font-mono">/ {totalEmployees} Staf</span>
              </div>
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 group-hover:underline">
                Lihat Absensi Karyawan <ArrowUpRight size={14} />
              </p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-100 transition-colors">
              <Users size={24} />
            </div>
          </div>
          <div className="absolute left-0 bottom-0 h-1 w-full bg-emerald-500"></div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category overview column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Visual Category Stock Bars */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 font-sans">
                <TrendingUp size={18} className="text-indigo-600" />
                Sebaran Stok per Kategori Material
              </h3>
              <span className="text-xs text-slate-400">Total Stock Satuan</span>
            </div>
            <div className="space-y-4">
              {categoryChartData.map((data, idx) => {
                const maxStock = Math.max(...categoryChartData.map(d => d.totalStock), 100);
                const percent = Math.min(Math.round((data.totalStock / maxStock) * 100), 100);
                
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{data.name}</span>
                      <span className="text-slate-500 font-mono font-medium">
                        {data.totalStock} unit ({data.count} jenis)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          idx % 3 === 0 ? 'bg-indigo-500' : idx % 3 === 1 ? 'bg-amber-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Quick stock adjustment form */}
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <div className="p-1.5 bg-amber-50 text-amber-600 rounded">
                  <ArrowUpRight size={16} />
                </div>
                <h4 className="text-sm font-bold text-slate-800">Mutasi Stok Cepat</h4>
              </div>

              {stockSuccess && (
                <div className="mb-3 p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs">
                  {stockSuccess}
                </div>
              )}

              {stockError && (
                <div className="mb-3 p-2 bg-rose-50 text-rose-800 border border-rose-200 rounded text-xs font-semibold">
                  {stockError}
                </div>
              )}

              <form onSubmit={handleQuickStock} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Pilih Material</label>
                  <select 
                    required
                    value={selectedMatId}
                    onChange={(e) => setSelectedMatId(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200 rounded-md focus:bg-white focus:outline-indigo-500"
                  >
                    <option value="">-- Pilih Barang Bangunan --</option>
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.stock} {m.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Tipe Mutasi</label>
                    <div className="flex rounded-md border border-slate-200 overflow-hidden text-xs">
                      <button
                        type="button"
                        onClick={() => setQuickType('Masuk')}
                        className={`flex-1 py-1.5 font-semibold transition-colors ${
                          quickType === 'Masuk' ? 'bg-emerald-500 text-white' : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        Masuk
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickType('Keluar')}
                        className={`flex-1 py-1.5 font-semibold transition-colors ${
                          quickType === 'Keluar' ? 'bg-rose-500 text-white' : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        Keluar
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Jumlah (Qty)</label>
                    <input 
                      type="number"
                      min={1}
                      required
                      value={quickQty}
                      onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full text-xs p-2 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200 rounded-md focus:bg-white focus:outline-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">PIC Gudang</label>
                    <input 
                      type="text"
                      placeholder="Contoh: Budi S."
                      value={quickPic}
                      onChange={(e) => setQuickPic(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Catatan</label>
                    <input 
                      type="text"
                      placeholder="e.g. Pembelian supplier"
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!selectedMatId}
                  className="w-full mt-2 bg-slate-800 hover:bg-indigo-600 hover:text-white transition-all text-slate-300 font-bold py-2 px-4 rounded-md text-xs cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  Eksekusi Mutasi Stok
                </button>
              </form>
            </div>

            {/* Quick check-in/employee attendance */}
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded">
                  <CheckCircle size={16} />
                </div>
                <h4 className="text-sm font-bold text-slate-800">Presensi Karyawan Kilat</h4>
              </div>

              {attSuccess && (
                <div className="mb-3 p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs">
                  {attSuccess}
                </div>
              )}

              <form onSubmit={handleQuickAttendance} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Pilih Karyawan</label>
                  <select 
                    required
                    value={selectedEmpId}
                    onChange={(e) => setSelectedEmpId(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md focus:bg-white focus:outline-emerald-500"
                  >
                    <option value="">-- Pilih Karyawan Toko --</option>
                    {employees.map(emp => {
                      const todayAtt = attendance.find(a => a.employeeId === emp.id);
                      const statusLabel = todayAtt ? todayAtt.status : 'Belum Presensi';
                      return (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.role}) - [{statusLabel}]
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Status Kehadiran</label>
                  <div className="grid grid-cols-4 gap-1 text-xs font-semibold">
                    {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as AttendanceStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setQuickStatus(st)}
                        className={`py-1.5 rounded border text-center transition-all ${
                          quickStatus === st 
                            ? st === 'Hadir' 
                              ? 'bg-emerald-500 text-white border-emerald-500' 
                              : st === 'Izin' 
                                ? 'bg-sky-500 text-white border-sky-500' 
                                : st === 'Sakit' 
                                  ? 'bg-amber-500 text-white border-amber-500' 
                                  : 'bg-rose-500 text-white border-rose-500'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Catatan Kehadiran</label>
                  <input 
                    type="text"
                    placeholder="e.g. Masuk shift pagi / Izin sakit gigi"
                    value={quickAttNote}
                    onChange={(e) => setQuickAttNote(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedEmpId}
                  className="w-full mt-2 bg-slate-800 hover:bg-emerald-600 hover:text-white transition-all text-slate-300 font-bold py-2 @px-4 rounded-md text-xs cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  Simpan Presensi Sore/Pagi ini
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* Recent logs and alerts column */}
        <div className="space-y-6">
          
          {/* Recent Logs & Activities */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs h-[480px] flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <FileText size={18} className="text-slate-500" />
                Histori Aktivitas Terkini
              </h3>
              <button 
                onClick={() => setActiveTab('logs')}
                className="text-[11px] font-semibold text-indigo-600 hover:underline"
              >
                Lihat Semua
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
              {logs.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs text-slate-300">
                  Belum ada aktivitas mutasi barang.
                </div>
              ) : (
                logs.slice(0, 10).map((log) => (
                  <div key={log.id} className="text-xs p-3 bg-slate-50 border border-slate-100 rounded-lg flex flex-col gap-1.5 hover:ring-1 hover:ring-slate-200 transition-all">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800 truncate max-w-[150px]" title={log.materialName}>
                        {log.materialName}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-mono font-bold ${
                        log.type === 'Masuk' 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : log.type === 'Keluar' 
                            ? 'bg-rose-50 text-rose-700' 
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {log.type === 'Masuk' ? '▲ Masuk' : log.type === 'Keluar' ? '▼ Keluar' : '◆ Sesuai'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-mono">
                      <span className="font-bold">
                        {log.type === 'Masuk' ? '+' : log.type === 'Keluar' ? '-' : ''}{Math.abs(log.quantity)}
                      </span>
                      <span className="text-slate-400">({log.prevStock} ➔ {log.newStock})</span>
                    </div>

                    <p className="text-slate-500 text-[11px] bg-white p-1 rounded border border-slate-100 font-light truncate">
                      "{log.notes}"
                    </p>

                    <div className="flex justify-between text-[10px] text-slate-400 font-sans pt-0.5 border-t border-slate-100 mt-1">
                      <span>PIC: {log.user}</span>
                      <span>{log.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Today's fast alerts */}
          <div className="bg-red-50/40 border border-red-100 p-5 rounded-xl">
            <h4 className="text-xs font-extrabold text-red-800 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <AlertTriangle size={15} /> SOP Kontrol Stok
            </h4>
            <ul className="text-xs text-red-700 space-y-1.5 list-disc list-inside font-light">
              <li>Pastikan restock diinput PIC sesaat setelah bongkar muatan supplier.</li>
              <li>Sopir dilarang memuat barang tanpa Surat Jalan (Keluar Barang).</li>
              <li>Absensi maksimal dilakukan jam <b>08.15 WIB</b>. Lebih dari itu dianggap terlambat.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
