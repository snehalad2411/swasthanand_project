import React, { useState } from 'react';
import { useProducts, type Product } from '../../context/ProductContext';
import { API_BASE_URL } from '../../config/api';
import { Search, Plus, Edit2, Trash2, X, Upload, Loader2, Package, Tag, Layers, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { DebouncedSearch } from '../ui/DebouncedSearch';

const AdminProducts: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, categories } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState<Omit<Product, 'id'>>({
    name: '',
    price: 0,
    image: '',
    category: 'Spices',
    batchId: '',
    origin: 'Maharashtra, India',
    description: '',
    harvestDate: '',
    weatherTemp: '',
    growthQuality: 'Excellent',
    organicMatter: '4.0%',
    nitrogen: '1.5%',
    zeroPesticides: 'Verified',
    certificateUrl: ''
  });

  const handleOpenForm = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setForm({
        name: product.name,
        price: Number(product.price),
        image: product.image,
        category: product.category,
        batchId: product.batchId,
        origin: product.origin,
        description: product.description,
        harvestDate: product.harvestDate || '',
        weatherTemp: product.weatherTemp || '',
        growthQuality: product.growthQuality || 'Excellent',
        organicMatter: product.organicMatter || '4.0%',
        nitrogen: product.nitrogen || '1.5%',
        zeroPesticides: product.zeroPesticides || 'Verified',
        certificateUrl: product.certificateUrl || ''
      });
    } else {
      setEditingProduct(null);
      setForm({
        name: '',
        price: 0,
        image: '',
        category: categories[1] || 'Spices',
        batchId: `BATCH-${Math.floor(1000 + Math.random() * 9000)}`,
        origin: 'Maharashtra, India',
        description: '',
        harvestDate: new Date().toISOString().split('T')[0],
        weatherTemp: '28°C',
        growthQuality: 'Excellent',
        organicMatter: '4.2%',
        nitrogen: '1.8%',
        zeroPesticides: 'Verified',
        certificateUrl: ''
      });
    }
    setIsFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('productName', form.name || 'Product');

    try {
      const response = await fetch(`${API_BASE_URL}/api/files/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (data.url) {
        setForm(prev => ({ ...prev, certificateUrl: data.url }));
        toast.success('Certificate uploaded successfully');
      } else {
        toast.error('Failed to upload file. Check API logs.');
      }
    } catch (err) {
      console.error('File upload error:', err);
      toast.error('Failed to upload file. Check API logs.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, { ...form, price: Number(form.price) });
    } else {
      addProduct({ ...form, price: Number(form.price) });
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this product from the marketplace?')) {
      deleteProduct(id);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/2 border border-white/5 p-6 rounded-[24px]">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Product Catalog</h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{products.length} listed offerings</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <DebouncedSearch
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search products, category, or batch ID..."
            className="w-full md:w-96"
            inputClassName="bg-slate-900 border-indigo-500/30 focus:border-indigo-500 text-white placeholder:text-slate-500"
          />
          <button
            onClick={() => handleOpenForm()}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all"
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-white/5">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                : 'text-slate-400 hover:text-white hover:bg-white/4'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full text-center p-20 bg-white/2 border border-white/5 rounded-[32px]">
            <Package size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-sm font-bold text-slate-500">No products listed in category.</p>
          </div>
        ) : (
          filteredProducts.map(p => (
            <motion.div
              layout
              key={p.id}
              className="bg-white/2 border border-white/5 hover:border-white/10 rounded-[28px] overflow-hidden flex flex-col justify-between group transition-all duration-300"
            >
              {/* Image & Badges */}
              <div className="relative h-48 bg-slate-900 flex items-center justify-center overflow-hidden">
                <img
                  src={p.image || '/images/products/placeholder.jpg'}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600';
                  }}
                />
                <span className="absolute top-4 left-4 bg-slate-950/70 backdrop-blur-md text-[9px] font-black text-indigo-400 border border-indigo-500/30 uppercase tracking-widest px-2.5 py-1 rounded-lg">
                  {p.category}
                </span>
                <span className="absolute bottom-4 right-4 bg-indigo-600 text-white font-black text-xs px-3 py-1 rounded-xl shadow-lg">
                  ₹{p.price}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-black text-white text-lg tracking-tight line-clamp-1">{p.name}</h3>
                  <p className="text-slate-400 text-xs font-medium line-clamp-2 mt-1.5">{p.description}</p>
                </div>

                <div className="flex flex-col gap-2 pt-3 border-t border-white/5 text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  <div className="flex justify-between">
                    <span>Batch Code</span>
                    <span className="text-white">{p.batchId || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Zero Pesticides</span>
                    <span className="text-emerald-400">{p.zeroPesticides || 'Verified'}</span>
                  </div>
                </div>

                {/* Grid Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleOpenForm(p)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 border border-white/10 hover:border-indigo-500/30 bg-white/3 hover:bg-indigo-500/10 text-slate-300 hover:text-indigo-400 font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all"
                  >
                    <Edit2 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 border border-rose-500/15 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Edit/Add Product Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl bg-[#0d1020] border border-white/10 rounded-[32px] shadow-2xl z-50 overflow-hidden flex flex-col max-h-[85vh] text-slate-100"
            >
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/2">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-500/15 text-indigo-400 rounded-xl border border-indigo-500/25">
                    <Layers size={18} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingProduct ? 'Modify Listing' : 'New Catalog Entry'}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Marketplace catalog product specifications</p>
                  </div>
                </div>
                <button onClick={() => setIsFormOpen(false)} className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                
                {/* Core Specifications */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/30 rounded-xl p-3.5 text-xs font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Pricing (INR) *</label>
                    <input
                      type="number"
                      required
                      value={form.price || ''}
                      onChange={e => setForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/30 rounded-xl p-3.5 text-xs font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Marketplace Category *</label>
                    <select
                      value={form.category}
                      onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/30 rounded-xl p-3.5 text-xs font-bold outline-none"
                    >
                      {categories.filter(c => c !== 'All').map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Visual Assets Image URL</label>
                    <input
                      type="text"
                      placeholder="/images/products/custom-item.jpg"
                      value={form.image}
                      onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/30 rounded-xl p-3.5 text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Marketplace Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 focus:border-indigo-500/30 rounded-xl p-3.5 text-xs font-bold outline-none resize-none"
                  />
                </div>

                {/* Agriculture Telemetry Section */}
                <div className="p-5 bg-white/2 border border-white/5 rounded-2xl space-y-4">
                  <span className="block text-[9px] font-black text-indigo-400 uppercase tracking-[0.15em] border-b border-white/5 pb-2">Traceability & Harvest Telemetry</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Origin Location</label>
                      <input
                        type="text"
                        value={form.origin}
                        onChange={e => setForm(prev => ({ ...prev, origin: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Batch Identification</label>
                      <input
                        type="text"
                        value={form.batchId}
                        onChange={e => setForm(prev => ({ ...prev, batchId: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Harvest Date</label>
                      <input
                        type="date"
                        value={form.harvestDate}
                        onChange={e => setForm(prev => ({ ...prev, harvestDate: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Weather Temp</label>
                      <input
                        type="text"
                        value={form.weatherTemp}
                        onChange={e => setForm(prev => ({ ...prev, weatherTemp: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Organic Matter</label>
                      <input
                        type="text"
                        value={form.organicMatter}
                        onChange={e => setForm(prev => ({ ...prev, organicMatter: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Nitrogen Level</label>
                      <input
                        type="text"
                        value={form.nitrogen}
                        onChange={e => setForm(prev => ({ ...prev, nitrogen: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-bold outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload certificates */}
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pesticide Lab Certificate</label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/2 border border-white/5 p-4 rounded-2xl">
                    <label className="flex items-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/25 px-4 py-2.5 rounded-xl cursor-pointer font-black text-xs uppercase tracking-wider transition-all select-none">
                      {isUploading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Upload size={16} />
                      )}
                      <span>Choose File</span>
                      <input type="file" onChange={handleFileUpload} className="hidden" accept=".pdf,image/*" disabled={isUploading} />
                    </label>
                    <div className="flex-1 min-w-0">
                      {form.certificateUrl ? (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-extrabold">
                          <CheckCircle2 size={16} />
                          <span className="truncate">File Linked Successfully</span>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-500 font-semibold">Upload pesticide analysis PDF or image file (max 10MB)</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-6 py-3 border border-white/10 hover:bg-white/5 font-black text-xs uppercase tracking-wider rounded-xl transition-all text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg"
                  >
                    {editingProduct ? 'Save Changes' : 'Confirm Listing'}
                  </button>
                </div>

              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminProducts;
