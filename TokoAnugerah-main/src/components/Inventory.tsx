import React, { useState } from 'react';
import { MaterialItem, StockLog } from '../types';
import { 
  Package, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  X,
  PlusCircle,
  MinusCircle,
  MapPin,
  Tag
} from 'lucide-react';
import { CATEGORIES } from '../data';

interface InventoryProps {
  materials: MaterialItem[];
  onAddMaterial: (item: Omit<MaterialItem, 'id'>) => void;
  onEditMaterial: (item: MaterialItem) => void;
  onDeleteMaterial: (id: string) => void;
  onUpdateStock: (id: string, type: 'Masuk' | 'Keluar', qty: number, note: string, PIC: string) => void;
  filterLowStockInitially: boolean;
  setFilterLowStockInitially: (val: boolean) => void;
}

export default function Inventory({
  materials,
  onAddMaterial,
  onEditMaterial,
  onDeleteMaterial,
  onUpdateStock,
  filterLowStockInitially,
  setFilterLowStockInitially
}: InventoryProps) {
  // Filters & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  
  // Modals / Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showStockMoveForm, setShowStockMoveForm] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialItem | null>(null);

  // Error message for forms
  const [errorMsg, setErrorMsg] = useState('');
  // Delete Confirmation State
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<MaterialItem | null>(null);

  // New Item States
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Semen & Pasir');
  const [newSku, setNewSku] = useState('');
  const [newStock, setNewStock] = useState<number>(100);
  const [newMinStock, setNewMinStock] = useState<number>(20);
  const [newUnit, setNewUnit] = useState('Pcs');
  const [newPrice, setNewPrice] = useState<number>(50000);
  const [newLocation, setNewLocation] = useState('Gudang Utama');

  // Edit Item States
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editCat, setEditCat] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editMinStock, setEditMinStock] = useState<number>(10);
  const [editUnit, setEditUnit] = useState('');
  const [editPrice, setEditPrice] = useState<number>(10000);
  const [editLocation, setEditLocation] = useState('');

  // Stock mutation State
  const [moveType, setMoveType] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [moveQty, setMoveQty] = useState<number>(10);
  const [moveNote, setMoveNote] = useState('');
  const [movePic, setMovePic] = useState('');

  // Generate SKU dynamically based on Name/Category as a nice feature
  const autoGenerateSKU = (name: string, cat: string) => {
    if (!name) return '';
    const prefixCat = cat.split('&')[0].trim().substring(0, 3).toUpperCase();
    const cleanName = name.replace(/[^a-zA-Z0-9 ]/g, '').split(' ')[0].substring(0, 3).toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    return `${prefixCat}-${cleanName}-${rand}`;
  };

  const handleOpenAddForm = () => {
    setErrorMsg('');
    setShowAddForm(true);
    setNewName('');
    setNewCat('Semen & Pasir');
    setNewSku('');
    setNewStock(100);
    setNewMinStock(20);
    setNewUnit('Zak');
    setNewPrice(65000);
    setNewLocation('Gudang Utama - Rak A');
  };

  const handleNameChangeForSku = (val: string, category: string) => {
    setNewName(val);
    setNewSku(autoGenerateSKU(val, category));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) {
      setErrorMsg('Nama barang dan SKU wajib diisi');
      return;
    }
    setErrorMsg('');
    onAddMaterial({
      name: newName,
      category: newCat,
      sku: newSku,
      stock: newStock,
      minStock: newMinStock,
      unit: newUnit,
      price: newPrice,
      location: newLocation,
    });
    setShowAddForm(false);
  };

  const handleOpenEditForm = (item: MaterialItem) => {
    setErrorMsg('');
    setSelectedMaterial(item);
    setEditId(item.id);
    setEditName(item.name);
    setEditCat(item.category);
    setEditSku(item.sku);
    setEditMinStock(item.minStock);
    setEditUnit(item.unit);
    setEditPrice(item.price);
    setEditLocation(item.location);
    setShowEditForm(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editSku.trim()) {
      setErrorMsg('Nama barang dan SKU wajib diisi');
      return;
    }
    setErrorMsg('');
    if (selectedMaterial) {
      onEditMaterial({
        ...selectedMaterial,
        id: editId,
        name: editName,
        category: editCat,
        sku: editSku,
        minStock: editMinStock,
        unit: editUnit,
        price: editPrice,
        location: editLocation,
      });
      setShowEditForm(false);
    }
  };

  const handleOpenStockMove = (item: MaterialItem) => {
    setErrorMsg('');
    setSelectedMaterial(item);
    setMoveType('Masuk');
    setMoveQty(10);
    setMoveNote('');
    setMovePic('');
    setShowStockMoveForm(true);
  };

  const handleStockMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    if (moveType === 'Keluar' && selectedMaterial.stock < moveQty) {
      setErrorMsg(`Gagal! Stok ${selectedMaterial.name} saat ini hanya ${selectedMaterial.stock} ${selectedMaterial.unit}. Tidak dapat mencatatkan pengeluaran sebesar ${moveQty} ${selectedMaterial.unit}.`);
      return;
    }

    setErrorMsg('');
    onUpdateStock(
      selectedMaterial.id,
      moveType,
      moveQty,
      moveNote || `Penyesuaian stok manual barang ${moveType}`,
      movePic || 'Admin Gudang'
    );
    setShowStockMoveForm(false);
  };

  // Filter materials based on search, category and danger stock level
  const filteredMaterials = (materials || []).filter(item => {
    if (!item) return false;
    const sTerm = (searchTerm || '').toLowerCase();
    const name = (item.name || '').toLowerCase();
    const sku = (item.sku || '').toLowerCase();
    const location = (item.location || '').toLowerCase();
    
    const matchSearch = name.includes(sTerm) || 
                        sku.includes(sTerm) ||
                        location.includes(sTerm);
    
    const matchCategory = selectedCategory === 'Semua Kategori' || item.category === selectedCategory;
    const matchLowStock = !filterLowStockInitially || (item.stock <= item.minStock);

    return matchSearch && matchCategory && matchLowStock;
  });

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p);
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Header bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-md font-bold text-slate-800 flex items-center gap-2">
            <Package size={20} className="text-indigo-600" />
            Manajemen Inventaris & Stok Barang Bangunan
          </h3>
          <button
            id="btn-add-material-trigger"
            onClick={handleOpenAddForm}
            className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-950 transition-colors text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer shadow-sm"
          >
            <Plus size={16} />
            Tambah Material Baru
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
          {/* Search bar */}
          <div className="md:col-span-5 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama barang, SKU, atau gudang..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
            />
          </div>

          {/* Category SELECT filter */}
          <div className="md:col-span-3 relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 appearance-none"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Out of Stock Checkbox slider */}
          <div className="md:col-span-4 flex items-center justify-end">
            <label className="flex items-center gap-2 cursor-pointer text-xs select-none">
              <input
                type="checkbox"
                checked={filterLowStockInitially}
                onChange={(e) => setFilterLowStockInitially(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className={`font-semibold ${filterLowStockInitially ? 'text-amber-700 font-bold' : 'text-slate-500'}`}>
                ⚠️ Tampilkan Stok Menipis Saja ({materials.filter(m => m.stock <= m.minStock).length})
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Material Stock Grid Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Info Barang</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Stok Saat Ini</th>
                <th className="py-3 px-4 text-right">Stok Minimum</th>
                <th className="py-3 px-4 text-right">Harga Jual (Pcs/Zak)</th>
                <th className="py-3 px-4">Lokasi Rak</th>
                <th className="py-3 px-4 text-center">Aksi Mutasi / Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs md:text-sm">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertTriangle size={32} className="text-slate-300" />
                      <p className="font-semibold text-slate-500">Tidak ada material yang cocok</p>
                      <p className="text-xs text-slate-400">Ubah filter pencarian atau pastikan penulisan kata kunci benar</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((item) => {
                  const isLow = item.stock <= item.minStock;
                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        isLow ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{item.name}</span>
                          <span className="text-xs font-mono text-slate-400 mt-0.5">{item.sku}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className={`font-mono font-bold text-sm ${isLow ? 'text-red-600' : 'text-slate-800'}`}>
                            {item.stock} {item.unit}
                          </span>
                          {isLow && (
                            <span className="text-[10px] text-red-600 font-semibold bg-red-50 border border-red-100 px-1 py-0.2 rounded-sm mt-0.5 animate-pulse">
                              ⚠️ Stok Menipis!
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-500">
                        {item.minStock} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-bold font-mono text-slate-700">
                        {formatPrice(item.price)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-light max-w-[150px] truncate" title={item.location}>
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-slate-400 shrink-0" />
                          {item.location}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Stock adjustment fast button */}
                          <button
                            title="Mutasikan Stok (Masuk/Keluar)"
                            onClick={() => handleOpenStockMove(item)}
                            className="flex items-center gap-1 bg-indigo-50 hover:bg-indigo-600 hover:text-white transition-all text-indigo-700 text-xs px-2.5 py-1.5 rounded font-bold cursor-pointer"
                          >
                            <TrendingUp size={14} />
                            Stok
                          </button>
                          
                          {/* Edit Details */}
                          <button
                            title="Edit Detail Material"
                            onClick={() => handleOpenEditForm(item)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                          >
                            <Edit size={14} />
                          </button>

                          {/* Delete Item */}
                          <button
                            title="Hapus Material"
                            onClick={() => {
                              setDeleteConfirmItem(item);
                            }}
                            className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL 1: TAMBAH MATERIAL BARU --- */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="flex justify-between items-center bg-slate-50 px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <PlusCircle size={18} className="text-emerald-600" />
                Tambah Material Baru Baru
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 text-xs md:text-sm">
              {errorMsg && (
                <div className="bg-rose-50 text-rose-700 p-3 rounded-lg border border-rose-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Barang Material</label>
                <input 
                  type="text"
                  required
                  placeholder="Contoh: Semen Gresik 40kg / Cat Putih Avian 5kg"
                  value={newName}
                  onChange={(e) => handleNameChangeForSku(e.target.value, newCat)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-800 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Kategori</label>
                  <select 
                    value={newCat}
                    onChange={(e) => {
                      setNewCat(e.target.value);
                      setNewSku(autoGenerateSKU(newName, e.target.value));
                    }}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                  >
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Kode SKU Barang</label>
                  <input 
                    type="text"
                    required
                    placeholder="Auto generated atau ketik manual"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Stok Awal</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Stok Minimum</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Satuan (Unit)</label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                  >
                    <option value="Zak">Zak (Semen)</option>
                    <option value="Batang">Batang (Besi/Pipa)</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Colt">Colt (Pasir/Batu)</option>
                    <option value="Kubik">Kubik (Hebel/Kayu)</option>
                    <option value="Roll">Roll (Kawat/Selang)</option>
                    <option value="Kaleng">Kaleng</option>
                    <option value="Pail">Pail (Cat Besar)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Harga Jual Satuan (IDR)</label>
                  <input 
                    type="number"
                    min={0}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Lokasi Penyimpanan Rak</label>
                  <input 
                    type="text"
                    placeholder="e.g. Gudang Utama / Rak B-2"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                  />
                </div>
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
                  className="flex-1 text-center py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 transition-colors text-white rounded-lg cursor-pointer"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: EDIT DETAIL MATERIAL --- */}
      {showEditForm && selectedMaterial && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="flex justify-between items-center bg-slate-50 px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Edit size={16} className="text-indigo-600" />
                Edit Detail Data: {selectedMaterial.name}
              </h3>
              <button 
                onClick={() => setShowEditForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 text-xs md:text-sm">
              {errorMsg && (
                <div className="bg-rose-50 text-rose-700 p-3 rounded-lg border border-rose-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Barang</label>
                <input 
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 text-slate-800 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Kategori</label>
                  <select 
                    value={editCat}
                    onChange={(e) => setEditCat(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                  >
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">SKU</label>
                  <input 
                    type="text"
                    required
                    value={editSku}
                    onChange={(e) => setEditSku(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Stok Saat Ini (Hanya Baca)</label>
                  <div className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-mono font-bold">
                    {selectedMaterial.stock} {selectedMaterial.unit}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">Edit lewat tombol "Stok"</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Stok Minimum</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={editMinStock}
                    onChange={(e) => setEditMinStock(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Satuan (Unit)</label>
                  <input 
                    type="text"
                    required
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Harga Jual Satuan (IDR)</label>
                  <input 
                    type="number"
                    min={0}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Lokasi Penyimpanan Rak</label>
                  <input 
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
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

      {/* --- MODAL 3: KELOLA MASUK/KELUAR STOK --- */}
      {showStockMoveForm && selectedMaterial && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className={`flex justify-between items-center px-5 py-4 border-b border-slate-100 ${
              moveType === 'Masuk' ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
            }`}>
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <TrendingUp size={18} />
                Mutasi Kelola Stok: {selectedMaterial.name}
              </h3>
              <button 
                onClick={() => setShowStockMoveForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-white shadow-xs rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleStockMoveSubmit} className="p-5 space-y-4 text-xs md:text-sm">
              {errorMsg && (
                <div className="bg-rose-50 text-rose-700 p-3 rounded-lg border border-rose-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 grid grid-cols-2 text-center text-xs">
                <div>
                  <span className="block text-slate-400">Stok Saat Ini</span>
                  <span className="font-mono font-black text-slate-800 text-lg">
                    {selectedMaterial.stock} {selectedMaterial.unit}
                  </span>
                </div>
                <div className="border-l border-slate-200">
                  <span className="block text-slate-400">Batas Minimum</span>
                  <span className="font-mono font-bold text-amber-600 text-lg">
                    {selectedMaterial.minStock} {selectedMaterial.unit}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Jenis Gerakan Stok</label>
                <div className="flex rounded-md border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setMoveType('Masuk')}
                    className={`flex-1 py-2 text-xs font-bold transition-colors ${
                      moveType === 'Masuk' ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    ▲ Masuk (Kulakan / Restock)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoveType('Keluar')}
                    className={`flex-1 py-2 text-xs font-bold transition-colors ${
                      moveType === 'Keluar' ? 'bg-rose-500 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    ▼ Keluar (Penjualan / Kirim)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Jumlah Mutasi</label>
                  <input 
                    type="number"
                    min={1}
                    required
                    value={moveQty}
                    onChange={(e) => setMoveQty(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">PIC (Penanggung Jawab)</label>
                  <input 
                    type="text"
                    required
                    placeholder="Nama Staf / Kasir"
                    value={movePic}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                    onChange={(e) => setMovePic(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Keterangan / Alasan Mutasi</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Pembelian Supplier, Nota #8210, Proyek, dll"
                  value={moveNote}
                  onChange={(e) => setMoveNote(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500"
                />
              </div>

              {/* Estimate Preview */}
              <div className="p-2.5 bg-slate-100 rounded-lg text-xs font-mono text-slate-600 text-center">
                Estimasi Stok Setelah Mutasi:{' '}
                <span className="font-bold text-slate-800">
                  {moveType === 'Masuk' 
                    ? selectedMaterial.stock + moveQty 
                    : selectedMaterial.stock - moveQty
                  } {selectedMaterial.unit}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStockMoveForm(false)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`flex-1 text-center py-2 text-xs font-bold text-white rounded-lg cursor-pointer ${
                    moveType === 'Masuk' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Eksekusi Mutasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EXTRA MODAL: KONFIRMASI HAPUS MATERIAL --- */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="flex justify-between items-center bg-rose-50 px-5 py-4 border-b border-rose-100">
              <h3 className="text-sm font-bold text-rose-800 flex items-center gap-1.5">
                <AlertTriangle size={18} className="text-rose-600 animate-bounce" />
                Konfirmasi Hapus Material
              </h3>
              <button 
                onClick={() => setDeleteConfirmItem(null)}
                className="text-slate-400 hover:text-slate-600 bg-white/80 rounded-full p-0.5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs md:text-sm">
              <p className="text-slate-600 font-medium leading-relaxed">
                Apakah Anda benar-benar yakin ingin menghapus data material <span className="font-extrabold text-slate-900">"{deleteConfirmItem.name}"</span> dari sistem?
              </p>
              <div className="bg-slate-50 p-3 rounded-lg space-y-1 text-xs border border-slate-100">
                <div className="flex justify-between"><span className="text-slate-400">Kode SKU:</span><span className="font-mono font-bold text-slate-700">{deleteConfirmItem.sku}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Kategori:</span><span className="font-semibold text-slate-700">{deleteConfirmItem.category}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Stok Gudang:</span><span className="font-extrabold text-slate-800">{deleteConfirmItem.stock} {deleteConfirmItem.unit}</span></div>
              </div>
              <p className="text-[11px] text-amber-600 font-bold flex items-center gap-1">
                <AlertTriangle size={12} /> Tindakan ini bersifat permanen dan akan mencatatkan penyesuaian di histori log mutasi barang.
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmItem(null)}
                  className="flex-1 text-center py-2 text-xs font-bold bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteMaterial(deleteConfirmItem.id);
                    setDeleteConfirmItem(null);
                  }}
                  className="flex-1 text-center py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                >
                  Ya, Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
