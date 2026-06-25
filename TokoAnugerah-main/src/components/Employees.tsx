import React, { useState } from 'react';
import { Employee, AttendanceRecord, AttendanceStatus } from '../types';
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Phone, 
  Calendar, 
  X, 
  Check, 
  Search,
  UserCheck
} from 'lucide-react';
import { getTodayDateString } from '../data';

interface EmployeesProps {
  employees: Employee[];
  attendance: AttendanceRecord[];
  onAddEmployee: (emp: Omit<Employee, 'id'>) => void;
  onEditEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onRecordAttendance: (empId: string, status: AttendanceStatus, notes: string, time?: string) => void;
}

export default function Employees({
  employees,
  attendance,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onRecordAttendance
}: EmployeesProps) {
  // Navigation tabs inside Employee section
  const [innerTab, setInnerTab] = useState<'roster' | 'attendance'>('attendance');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals / forms state
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPresensiForm, setShowPresensiForm] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Custom inline warning & confirmation states
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteConfirmEmp, setDeleteConfirmEmp] = useState<Employee | null>(null);

  // New Employee state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'Admin' | 'Sales' | 'Kasir' | 'Staf Gudang' | 'Sopir' | 'Kernet'>('Staf Gudang');
  const [newPhone, setNewPhone] = useState('');
  const [newJoinDate, setNewJoinDate] = useState(getTodayDateString());

  // Edit Employee state
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<'Admin' | 'Sales' | 'Kasir' | 'Staf Gudang' | 'Sopir' | 'Kernet'>('Staf Gudang');
  const [editPhone, setEditPhone] = useState('');
  const [editStatus, setEditStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [editJoinDate, setEditJoinDate] = useState('');

  // Attendance Single Presensi Record state
  const [attStatus, setAttStatus] = useState<AttendanceStatus>('Hadir');
  const [attNotes, setAttNotes] = useState('');
  const [attTime, setAttTime] = useState('');

  // Calculations for current stats
  const activeEmployees = employees.filter(e => e.status === 'Aktif');
  const today = getTodayDateString();
  const todayRecords = attendance.filter(r => r.date === today);

  const statsCount = {
    total: activeEmployees.length,
    hadir: todayRecords.filter(r => r.status === 'Hadir').length,
    izin: todayRecords.filter(r => r.status === 'Izin').length,
    sakit: todayRecords.filter(r => r.status === 'Sakit').length,
    alpa: todayRecords.filter(r => r.status === 'Alpa').length,
    belum: activeEmployees.length - todayRecords.filter(r => ['Hadir', 'Izin', 'Sakit', 'Alpa'].includes(r.status)).length
  };

  const handleOpenAddForm = () => {
    setErrorMsg('');
    setNewName('');
    setNewRole('Staf Gudang');
    setNewPhone('');
    setNewJoinDate(getTodayDateString());
    setShowAddForm(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      setErrorMsg('Nama dan phone number wajib diisi');
      return;
    }
    setErrorMsg('');
    onAddEmployee({
      name: newName,
      role: newRole,
      phone: newPhone,
      status: 'Aktif',
      joinDate: newJoinDate
    });
    setShowAddForm(false);
  };

  const handleOpenEditForm = (emp: Employee) => {
    setErrorMsg('');
    setSelectedEmp(emp);
    setEditId(emp.id);
    setEditName(emp.name);
    setEditRole(emp.role);
    setEditPhone(emp.phone);
    setEditStatus(emp.status);
    setEditJoinDate(emp.joinDate);
    setShowEditForm(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editPhone.trim()) {
      setErrorMsg('Nama dan phone number wajib diisi');
      return;
    }
    setErrorMsg('');
    onEditEmployee({
      id: editId,
      name: editName,
      role: editRole,
      phone: editPhone,
      status: editStatus,
      joinDate: editJoinDate
    });
    setShowEditForm(false);
  };

  const handleOpenPresensi = (emp: Employee) => {
    setSelectedEmp(emp);
    const existingRec = todayRecords.find(r => r.employeeId === emp.id);
    
    // Set form fields based on existing record for today if present
    setAttStatus(existingRec ? existingRec.status : 'Hadir');
    setAttNotes(existingRec ? (existingRec.notes || '') : '');
    
    // Default time now
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAttTime(existingRec ? (existingRec.checkIn || timeStr) : timeStr);
    
    setShowPresensiForm(true);
  };

  const handlePresensiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    onRecordAttendance(selectedEmp.id, attStatus, attNotes, attTime);
    setShowPresensiForm(false);
  };

  // Helper colors for attendance badges
  const getBadgeStyle = (status: AttendanceStatus) => {
    switch (status) {
      case 'Hadir':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Izin':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Sakit':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Alpa':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-400 border-slate-200';
    }
  };

  // Filtering employees list
  const filteredEmployees = (employees || []).filter(emp => {
    if (!emp) return false;
    const sTerm = (searchTerm || '').toLowerCase();
    const name = (emp.name || '').toLowerCase();
    const role = (emp.role || '').toLowerCase();
    const phone = emp.phone || '';
    const matchesSearch = name.includes(sTerm) || 
                          role.includes(sTerm) || 
                          phone.includes(sTerm);
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Attendance summary statistics strip for TODAY */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3 rounded-lg border border-slate-100 text-center">
          <span className="block text-[10px] text-slate-400 uppercase font-medium">Karyawan Aktif</span>
          <span className="text-xl font-bold font-mono text-slate-800">{statsCount.total}</span>
        </div>
        <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100 text-center">
          <span className="block text-[10px] text-emerald-600 uppercase font-bold">Hadir</span>
          <span className="text-xl font-extrabold font-mono text-emerald-700">{statsCount.hadir}</span>
        </div>
        <div className="bg-sky-50 rounded-lg p-3 border border-sky-100 text-center">
          <span className="block text-[10px] text-sky-600 uppercase font-bold">Izin</span>
          <span className="text-xl font-extrabold font-mono text-sky-700">{statsCount.izin}</span>
        </div>
        <div className="bg-amber-50 rounded-lg p-3 border border-amber-100 text-center">
          <span className="block text-[10px] text-amber-600 uppercase font-bold">Sakit</span>
          <span className="text-xl font-extrabold font-mono text-amber-700">{statsCount.sakit}</span>
        </div>
        <div className="bg-rose-50 rounded-lg p-3 border border-rose-100 text-center">
          <span className="block text-[10px] text-rose-600 uppercase font-bold">Alpa</span>
          <span className="text-xl font-extrabold font-mono text-rose-700">{statsCount.alpa}</span>
        </div>
        <div className="bg-slate-100 rounded-lg p-3 border border-slate-200 text-center">
          <span className="block text-[10px] text-slate-500 uppercase font-semibold">Belum Absen</span>
          <span className={`text-xl font-extrabold font-mono ${statsCount.belum > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-500'}`}>
            {statsCount.belum}
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        
        {/* Toggle tabs and actions */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex gap-1.5 p-1 bg-slate-200/60 rounded-lg self-start">
            <button
              onClick={() => setInnerTab('attendance')}
              className={`flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-md transition-all cursor-pointer ${
                innerTab === 'attendance' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserCheck size={14} />
              Absensi Hari Ini ({today})
            </button>
            <button
              id="employee-roster-tab"
              onClick={() => setInnerTab('roster')}
              className={`flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-md transition-all cursor-pointer ${
                innerTab === 'roster' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users size={14} />
              Daftar Roster Karyawan
            </button>
          </div>

          <div className="flex gap-2 text-xs">
            {/* Search filter input */}
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari karyawan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-xs pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg bg-white focus:outline-indigo-500 w-44"
              />
            </div>

            {innerTab === 'roster' && (
              <button
                id="btn-add-employee-trigger"
                onClick={handleOpenAddForm}
                className="flex items-center gap-1 bg-slate-800 hover:bg-slate-950 transition-colors text-white font-bold py-1.5 px-3 rounded-lg cursor-pointer"
              >
                <UserPlus size={14} />
                Tambah Karyawan
              </button>
            )}
          </div>
        </div>

        {/* INNER TAB: ATTENDANCE (PRESENSI REAL-TIME HARI INI) */}
        {innerTab === 'attendance' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-5">Karyawan / Jabatan</th>
                  <th className="py-3 px-5">Status Presensi</th>
                  <th className="py-3 px-5">Check In / Out</th>
                  <th className="py-3 px-5">Catatan Khusus</th>
                  <th className="py-3 px-5 text-center">Ketuk Presensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredEmployees.filter(e => e.status === 'Aktif').length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      Tidak ada karyawan aktif untuk dipresensi.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.filter(e => e.status === 'Aktif').map((emp) => {
                    const todayAtt = todayRecords.find(r => r.employeeId === emp.id);
                    const currentStatus: AttendanceStatus = todayAtt ? todayAtt.status : 'Belum Presensi';
                    
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-800">{emp.name}</span>
                            <span className="text-slate-400 font-medium text-[11px]">{emp.role}</span>
                          </div>
                        </td>
                        <td className="py-3 px-5">
                          <span className={`inline-block border px-2.5 py-1 rounded-full text-xs font-semibold ${getBadgeStyle(currentStatus)}`}>
                            {currentStatus}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex flex-col gap-0.5 font-mono text-slate-600">
                            <span>Check-In: <b>{todayAtt?.checkIn || '-'}</b></span>
                            <span>Check-Out: <b>{todayAtt?.checkOut || '-'}</b></span>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-slate-500 italic max-w-[200px] truncate" title={todayAtt?.notes}>
                          {todayAtt?.notes ? `"${todayAtt.notes}"` : '-'}
                        </td>
                        <td className="py-3 px-5 text-center">
                          <button
                            onClick={() => handleOpenPresensi(emp)}
                            className="bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer shadow-xs inline-flex items-center gap-1"
                          >
                            <Calendar size={13} />
                            Isi Presensi
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* INNER TAB: ROSTER (MANAJEMEN BIODATA KARYAWAN) */}
        {innerTab === 'roster' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-5">Nama Karyawan</th>
                  <th className="py-3 px-5">Peranan (Role)</th>
                  <th className="py-3 px-5">No Kontak WA/Telp</th>
                  <th className="py-3 px-5">Tanggal Bergabung</th>
                  <th className="py-3 px-5">Status Staf</th>
                  <th className="py-3 px-5 text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      Tidak ada karyawan yang ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="py-4 px-5 font-bold text-slate-800">
                        {emp.name}
                      </td>
                      <td className="py-3 px-5">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded font-semibold text-xs">
                          {emp.role}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-600 font-mono">
                        <span className="flex items-center gap-1">
                          <Phone size={13} className="text-slate-400 shrink-0" />
                          {emp.phone}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-500 font-light">
                        {emp.joinDate}
                      </td>
                      <td className="py-3 px-5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          emp.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditForm(emp)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                            title="Edit Data Karyawan"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => {
                              setDeleteConfirmEmp(emp);
                            }}
                            className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Hapus Karyawan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* --- MODAL A: TAMBAH KARYAWAN BARU --- */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden text-xs">
            <div className="flex justify-between items-center bg-slate-50 px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <UserPlus size={18} className="text-emerald-600" />
                Tambah Karyawan Toko Baru
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="bg-rose-50 text-rose-700 p-3 rounded-lg border border-rose-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Lengkap Karyawan</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Ahmad Fauzi"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-800 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Jabatan Peranan</label>
                  <select 
                    value={newRole}
                    onChange={(e: any) => setNewRole(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-800 font-semibold"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Kasir">Kasir</option>
                    <option value="Sales">Sales Toko</option>
                    <option value="Staf Gudang">Staf Gudang</option>
                    <option value="Sopir">Sopir</option>
                    <option value="Kernet">Kernet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nomor Telepon / WA</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 0812-xxxx-xxxx"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Mulai Bekerja</label>
                <input 
                  type="date"
                  value={newJoinDate}
                  onChange={(e) => setNewJoinDate(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 text-center py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 transition-colors text-white rounded-lg cursor-pointer animate-pulse"
                >
                  Simpan Biodata
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL B: EDIT DATA KARYAWAN --- */}
      {showEditForm && selectedEmp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden text-xs">
            <div className="flex justify-between items-center bg-slate-50 px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Edit size={16} className="text-indigo-600" />
                Edit Biodata Karyawan: {selectedEmp.name}
              </h3>
              <button 
                onClick={() => setShowEditForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="bg-rose-50 text-rose-700 p-3 rounded-lg border border-rose-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Lengkap</label>
                <input 
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Jabatan Peranan</label>
                  <select 
                    value={editRole}
                    onChange={(e: any) => setEditRole(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Kasir">Kasir</option>
                    <option value="Sales">Sales Toko</option>
                    <option value="Staf Gudang">Staf Gudang</option>
                    <option value="Sopir">Sopir</option>
                    <option value="Kernet">Kernet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Status Karyawan</label>
                  <select 
                    value={editStatus}
                    onChange={(e: any) => setEditStatus(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  >
                    <option value="Aktif">Aktif Bekerja</option>
                    <option value="Nonaktif">Non-Aktif / Resign</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nomor Telepon WA</label>
                  <input 
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Gabung</label>
                  <input 
                    type="date"
                    value={editJoinDate}
                    onChange={(e) => setEditJoinDate(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 text-center py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 transition-colors text-white rounded-lg cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL C: ISI PRESENSI / ABSENSI --- */}
      {showPresensiForm && selectedEmp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar size={18} className="text-indigo-600" />
                Catat Presensi Harian
              </h3>
              <button 
                onClick={() => setShowPresensiForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-white rounded-full p-0.5 cursor-pointer shadow-xs"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePresensiSubmit} className="p-5 space-y-4">
              <div className="text-center pb-2 border-b border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Presensi Untuk</span>
                <span className="block font-extrabold text-slate-800 text-sm mt-0.5">{selectedEmp.name}</span>
                <span className="text-xs text-indigo-600 font-mono">[{selectedEmp.role}]</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Pilih Status Kehadiran</label>
                <div className="grid grid-cols-2 gap-2 text-xs text-center font-bold">
                  {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as AttendanceStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAttStatus(st)}
                      className={`py-2 rounded-lg border transition-all ${
                        attStatus === st 
                          ? st === 'Hadir' 
                            ? 'bg-emerald-500 text-white border-emerald-500' 
                            : st === 'Izin' 
                              ? 'bg-blue-500 text-white border-blue-500' 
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

              {attStatus === 'Hadir' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Jam Datang (Check-In)</label>
                  <input 
                    type="time"
                    required
                    value={attTime}
                    onChange={(e) => setAttTime(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Catatan Keterangan</label>
                <input 
                  type="text"
                  placeholder="e.g. Tepat waktu / surat dokter sakit cacar"
                  value={attNotes}
                  onChange={(e) => setAttNotes(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-800"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPresensiForm(false)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 text-center py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 transition-colors text-white rounded-lg cursor-pointer"
                >
                  Simpan Presensi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EXTRA MODAL: KONFIRMASI NONAKTIFKAN KARYAWAN --- */}
      {deleteConfirmEmp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden text-xs md:text-sm">
            <div className="flex justify-between items-center bg-rose-50 px-5 py-4 border-b border-rose-100">
              <h3 className="text-sm font-bold text-rose-800 flex items-center gap-1.5">
                <AlertCircle size={18} className="text-rose-600 animate-pulse" />
                Konfirmasi Nonaktifkan Karyawan
              </h3>
              <button 
                onClick={() => setDeleteConfirmEmp(null)}
                className="text-slate-400 hover:text-slate-600 bg-white shadow-xs rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs md:text-sm">
              <p className="text-slate-600 font-medium leading-relaxed">
                Apakah Anda yakin ingin mengeluarkan atau menonaktifkan karyawan <span className="font-extrabold text-slate-900">"{deleteConfirmEmp.name}"</span>?
              </p>
              <div className="bg-slate-50 p-3 rounded-lg space-y-1 text-xs border border-slate-100">
                <div className="flex justify-between"><span className="text-slate-400">Jabatan:</span><span className="font-semibold text-slate-700">{deleteConfirmEmp.role}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Telepon:</span><span className="font-mono text-slate-700">{deleteConfirmEmp.phone}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Tanggal Gabung:</span><span className="font-semibold text-slate-700">{deleteConfirmEmp.joinDate}</span></div>
              </div>
              <p className="text-[11px] text-amber-600 font-bold flex items-center gap-1">
                <AlertCircle size={12} /> Data profil dan seluruh riwayat kehadiran sebelumnya akan tetap tersimpan di database penulisan log histori.
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmEmp(null)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEmployee(deleteConfirmEmp.id);
                    setDeleteConfirmEmp(null);
                  }}
                  className="flex-1 text-center py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                >
                  Ya, Keluarkan Karyawan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
