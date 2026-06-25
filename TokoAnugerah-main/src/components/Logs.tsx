import React, { useState } from 'react';
import { StockLog, AttendanceRecord, Employee, MaterialItem } from '../types';
import { 
  FileText, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw, 
  Calendar, 
  Clock, 
  Download, 
  Upload, 
  CheckCircle, 
  SlidersHorizontal,
  FileSpreadsheet,
  X
} from 'lucide-react';

interface LogsProps {
  logs: StockLog[];
  attendanceHistory: AttendanceRecord[];
  employees: Employee[];
  materials: MaterialItem[];
  onImportData: (importObj: { materials: MaterialItem[]; employees: Employee[]; attendance: AttendanceRecord[]; stockLogs: StockLog[] }) => void;
  onClearLogs: () => void;
}

export default function Logs({
  logs,
  attendanceHistory,
  employees,
  materials,
  onImportData,
  onClearLogs
}: LogsProps) {
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState<string>('Semua');
  const [subTab, setSubTab] = useState<'stock' | 'attendance' | 'backup'>('stock');
  
  // Attendance log search state
  const [attSearch, setAttSearch] = useState('');
  const [attStatusFilter, setAttStatusFilter] = useState<string>('Semua');

  // File import state
  const [importStatus, setImportStatus] = useState({ success: false, text: '' });

  // Custom inline clear confirmation modal state
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filtering Stock movement logs
  const filteredStockLogs = (logs || []).filter(lg => {
    if (!lg) return false;
    const sTerm = (logSearch || '').toLowerCase();
    const materialName = (lg.materialName || '').toLowerCase();
    const user = (lg.user || '').toLowerCase();
    const notes = (lg.notes || '').toLowerCase();
    
    const matchSearch = materialName.includes(sTerm) || 
                        user.includes(sTerm) || 
                        notes.includes(sTerm);

    const matchType = logTypeFilter === 'Semua' || lg.type === logTypeFilter;
    return matchSearch && matchType;
  });

  // Filtering Attendance records
  const filteredAttendance = (attendanceHistory || []).filter(att => {
    if (!att) return false;
    const sTerm = (attSearch || '').toLowerCase();
    const emp = (employees || []).find(e => e && e.id === att.employeeId);
    const empName = emp ? (emp.name || '').toLowerCase() : '';
    const empRole = emp ? (emp.role || '').toLowerCase() : '';
    const notes = (att.notes || '').toLowerCase();
    
    const matchSearch = empName.includes(sTerm) || 
                        empRole.includes(sTerm) || 
                        notes.includes(sTerm);

    const matchStatus = attStatusFilter === 'Semua' || att.status === attStatusFilter;
    return matchSearch && matchStatus;
  });

  // Export full app data to JSON file
  const handleExportJSON = () => {
    const fullData = {
      materials,
      employees,
      attendance: attendanceHistory,
      stockLogs: logs
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `toko_anugerah_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import app data from JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.materials && parsed.employees && parsed.attendance && parsed.stockLogs) {
          onImportData(parsed);
          setImportStatus({ success: true, text: 'Backup berhasil dipulihkan secara penuh!' });
          setTimeout(() => setImportStatus({ success: false, text: '' }), 5000);
        } else {
          setImportStatus({ success: false, text: 'Format file backup tidak valid. Harus mengandung data material, karyawan, absensi, dan log.' });
        }
      } catch (err) {
        setImportStatus({ success: false, text: 'Gagal memparsing file JSON. Silakan cek kembali file Anda.' });
      }
    };
    fileReader.readAsText(files[0]);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab select bar */}
      <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-xs flex flex-wrap gap-2">
        <button
          onClick={() => setSubTab('stock')}
          className={`flex items-center gap-1.5 text-xs font-bold py-2 px-4 rounded-lg transition-all cursor-pointer ${
            subTab === 'stock' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <FileSpreadsheet size={15} />
          Histori Mutasi Stok Barang
        </button>
        <button
          onClick={() => setSubTab('attendance')}
          className={`flex items-center gap-1.5 text-xs font-bold py-2 px-4 rounded-lg transition-all cursor-pointer ${
            subTab === 'attendance' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Calendar size={15} />
          Histori Absensi Karyawan
        </button>
        <button
          onClick={() => setSubTab('backup')}
          className={`flex items-center gap-1.5 text-xs font-bold py-2 px-4 rounded-lg transition-all cursor-pointer ${
            subTab === 'backup' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <RefreshCw size={15} />
          Ekspor-Impor Database (Backup)
        </button>
      </div>

      {/* SUBTAB 1 : STOCK MUTATION LOGS */}
      {subTab === 'stock' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center">
            
            <div className="flex items-center gap-2 w-full md:w-auto">
              <SlidersHorizontal size={16} className="text-slate-400" />
              <span className="text-xs font-bold text-slate-700">Filter Log:</span>
              <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold text-slate-600">
                {['Semua', 'Masuk', 'Keluar', 'Penyesuaian'].map(t => (
                  <button
                    key={t}
                    onClick={() => setLogTypeFilter(t)}
                    className={`py-1 px-3 rounded-md transition-all cursor-pointer ${
                      logTypeFilter === t ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-950'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full md:w-72">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari barang, alasan, atau penanggung jawab..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-700 font-medium"
              />
            </div>
            
            <div>
              <button 
                onClick={() => {
                  setShowClearConfirm(true);
                }}
                className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
              >
                Kosongkan Semua Log
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-5">Waktu Mutasi</th>
                    <th className="py-3 px-5">Bahan Bangunan / Material</th>
                    <th className="py-3 px-5">Jenis Mutasi</th>
                    <th className="py-3 px-5 text-right">Perubahan Qty</th>
                    <th className="py-3 px-5 text-right">Alur Stok (Sblm ➔ Ssdh)</th>
                    <th className="py-3 px-5">Keterangan Catatan</th>
                    <th className="py-3 px-5">Penandatangan (PIC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredStockLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        Tidak ada log mutasi stok yang tercatat dalam kriteria ini.
                      </td>
                    </tr>
                  ) : (
                    filteredStockLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/40 transition-all font-light">
                        <td className="py-3.5 px-5 text-slate-400 font-mono">
                          {log.timestamp}
                        </td>
                        <td className="py-3 px-5 font-bold text-slate-800">
                          {log.materialName}
                        </td>
                        <td className="py-3 px-5">
                          <span className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm ${
                            log.type === 'Masuk' 
                              ? 'bg-emerald-50 text-emerald-700' 
                              : log.type === 'Keluar' 
                                ? 'bg-rose-50 text-rose-700' 
                                : 'bg-amber-50 text-amber-700'
                          }`}>
                            {log.type}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right font-bold font-mono">
                          <span className={
                            log.type === 'Masuk' 
                              ? 'text-emerald-700' 
                              : log.type === 'Keluar' 
                                ? 'text-rose-700' 
                                : 'text-amber-700'
                          }>
                            {log.type === 'Masuk' ? '+' : log.type === 'Keluar' ? '-' : ''}
                            {Math.abs(log.quantity)}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right font-mono text-slate-400">
                          {log.prevStock} ➔ <b className="text-slate-800">{log.newStock}</b>
                        </td>
                        <td className="py-3 px-5 text-slate-600 max-w-[200px] truncate" title={log.notes}>
                          "{log.notes}"
                        </td>
                        <td className="py-3 px-5 text-slate-700 font-medium">
                          {log.user}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2 : ATTENDANCE HISTORY LIST */}
      {subTab === 'attendance' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center text-xs">
            <div className="flex gap-2 items-center flex-wrap">
              <span className="font-bold text-slate-700">Filter Kehadiran:</span>
              <div className="flex gap-1">
                {['Semua', 'Hadir', 'Izin', 'Sakit', 'Alpa'].map(st => (
                  <button
                    key={st}
                    onClick={() => setAttStatusFilter(st)}
                    className={`py-1 px-3.5 rounded border text-center transition-all ${
                      attStatusFilter === st 
                        ? 'bg-slate-800 text-white border-slate-800 font-bold' 
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full md:w-64">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari karyawan atau nama..."
                value={attSearch}
                onChange={(e) => setAttSearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-medium"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-5">Tanggal Presensi</th>
                    <th className="py-3 px-5">Nama Karyawan</th>
                    <th className="py-3 px-5">Jabatan / Role</th>
                    <th className="py-3 px-5">Status Absen</th>
                    <th className="py-3 px-5">Jam Check In</th>
                    <th className="py-3 px-5">Notes / Alasan Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        Tidak ada catatan riwayat absensi yang tersimpan saat ini.
                      </td>
                    </tr>
                  ) : (
                    filteredAttendance.map((rec) => {
                      const emp = employees.find(e => e.id === rec.employeeId);
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/40 transition-colors font-light">
                          <td className="py-3.5 px-5 font-mono text-slate-500">
                            {rec.date}
                          </td>
                          <td className="py-3 px-5 font-bold text-slate-800">
                            {emp ? emp.name : 'Unknown Employee'}
                          </td>
                          <td className="py-3 px-5 text-slate-500 font-medium">
                            {emp ? emp.role : 'Staff'}
                          </td>
                          <td className="py-3 px-5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              rec.status === 'Hadir' 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                                : rec.status === 'Izin' 
                                  ? 'bg-blue-50 text-blue-800 border-blue-100' 
                                  : rec.status === 'Sakit' 
                                    ? 'bg-amber-50 text-amber-800 border-amber-100' 
                                    : 'bg-rose-50 text-rose-800 border-rose-100'
                            }`}>
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3 px-5 font-mono font-medium text-slate-700">
                            {rec.checkIn || '08:00 WIB'}
                          </td>
                          <td className="py-3 px-5 text-slate-500 italic max-w-[250px] truncate" title={rec.notes}>
                            {rec.notes ? `"${rec.notes}"` : '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3 : BACKUP RESTORE CLOUD / JSON DATABASE */}
      {subTab === 'backup' && (
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-6">
          <div>
            <h4 className="text-md font-bold text-slate-800">Sistem Pencadangan Mandiri (Backup / Restore)</h4>
            <p className="text-xs text-slate-500 mt-1">
              Data inventaris material dan roster absensi karyawan disimpan secara aman di browser Anda (LocalStorage). 
              Untuk berjaga-jaga dari pembersihan history browser, lakukan pencadangan data ke dalam file fisik komputer Anda secara berkala.
            </p>
          </div>

          {importStatus.text && (
            <div className={`p-3.5 rounded-lg border text-xs font-semibold ${
              importStatus.success 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              {importStatus.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Box Export data */}
            <div className="p-5 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-4">
              <h5 className="text-sm font-bold text-indigo-900 flex items-center gap-1.5">
                <Download size={18} />
                Ekspor Semua Basis Data (Backup)
              </h5>
              <p className="text-xs text-indigo-700 font-light">
                Klik tombol di bawah untuk mendownload file `.json` berisi seluruh daftar semen/pasir/besi, data absensi karyawan, dan mutasi logs saat ini.
              </p>
              <button
                onClick={handleExportJSON}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-lg cursor-pointer transition-colors shadow-xs"
              >
                Unduh Cadangan Basis Data (JSON)
              </button>
            </div>

            {/* Box Import data */}
            <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-4">
              <h5 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Upload size={18} />
                Impor / Pulihkan Basis Data (Restore)
              </h5>
              <p className="text-xs text-slate-600 font-light">
                Pilih file backup `.json` hasil ekspor Toko Anugerah sebelumnya untuk menimpa semua data aktif saat ini.
              </p>
              
              <div className="flex items-center gap-2">
                <label className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2 px-3.5 rounded-lg cursor-pointer transition-colors shadow-xs">
                  Pilih File Backup JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-400 font-mono">Hanya support format hasil export .json</span>
              </div>
            </div>

          </div>

          {/* Quick FAQ info panel */}
          <div className="bg-slate-50 p-4 border border-slate-100 rounded-lg text-[11px] text-slate-500 space-y-1.5">
            <span className="font-extrabold text-slate-700 block text-xs">⚠️ Catatan Penting Saat Restore:</span>
            <li>Melakukan "Restore" akan menimpa seluruh entri material, data karyawan, dan log absensi saat ini.</li>
            <li>Pastikan file JSON didapatkan dari tombol ekspor aplikasi ini agar menjamin kecocokan struktur field database.</li>
          </div>

        </div>
      )}

      {/* --- EXTRA MODAL: KONFIRMASI KOSONGKAN LOGS --- */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden text-xs md:text-sm">
            <div className="flex justify-between items-center bg-rose-50 px-5 py-4 border-b border-rose-100">
              <h3 className="text-sm font-bold text-rose-800 flex items-center gap-1.5">
                <SlidersHorizontal size={18} className="text-rose-600 animate-pulse" />
                Konfirmasi Kosongkan Log Histori
              </h3>
              <button 
                onClick={() => setShowClearConfirm(false)}
                className="text-slate-400 hover:text-slate-600 bg-white shadow-xs rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs md:text-sm">
              <p className="text-slate-600 font-medium leading-relaxed">
                Apakah Anda benar-benar yakin ingin menghapus <span className="font-extrabold text-slate-900">seluruh histori log transaksi mutasi barang</span> di sistem?
              </p>
              <p className="text-slate-500 text-xs leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                Langkah ini hanya membersihkan histori log untuk merestart/mengurangi ukuran database log transaksi. <span className="font-bold text-indigo-600">Data inventaris barang utama dan stok di gudang Anda tidak akan terhapus atau berkurang sedikit pun.</span>
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearLogs();
                    setShowClearConfirm(false);
                  }}
                  className="flex-1 text-center py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                >
                  Ya, Kosongkan Histori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
