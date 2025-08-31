import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Download, Pencil, Trash } from 'lucide-react';
import { Product } from '../../types';
import { useDashboardStore } from '../../stores/dashboardStore';
import * as productApi from '../../api/products';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

export const Products: React.FC = () => {
  const { products, fetchDashboardData, addProduct, updateProduct, deleteProduct } = useDashboardStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  useEffect(() => {
    if (!products.length) fetchDashboardData();
  }, [products.length, fetchDashboardData]);

  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category));
    return ['all', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchesQuery = [p.name, p.sku, p.category].some(v => v.toLowerCase().includes(query.toLowerCase()));
      const matchesCat = category === 'all' || p.category === category;
      return matchesQuery && matchesCat;
    });
  }, [products, query, category]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget as any;
    const payload: Omit<Product, 'id' | 'createdAt'> = {
      name: form.name.value,
      description: form.description.value,
      price: Number(form.price.value),
      category: form.category.value,
      stock: Number(form.stock.value),
      sku: form.sku.value,
      imageUrl: form.imageUrl.value || undefined,
    };
    try {
      if (editing) {
        await productApi.updateProduct(editing.id, payload);
        updateProduct(editing.id, payload);
        toast.success('Product updated');
      } else {
        const created = await productApi.createProduct(payload);
        addProduct(created);
        toast.success('Product created');
      }
      setShowModal(false);
      setEditing(null);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      toast.error('Failed to save product');
    }
  };

  const exportCSV = () => {
    const csv = Papa.unparse(filtered.map(({ id, name, sku, category, price, stock }) => ({ id, name, sku, category, price, stock })));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'products.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setShowModal(true);
  };

  const onDelete = async (id: string) => {
    await productApi.deleteProduct(id);
    deleteProduct(id);
    toast.success('Product deleted');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your product catalog</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={exportCSV} className="inline-flex items-center px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
              <Download className="h-4 w-4 mr-2"/> Export CSV
            </button>
            <button onClick={() => { setEditing(null); setShowModal(true); }} className="inline-flex items-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              <Plus className="h-4 w-4 mr-2"/> New Product
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-3 mb-4">
          <div className="relative">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." className="w-full pl-10 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-gray-100"/>
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400"/>
          </div>
          <div>
            <div className="flex items-center px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <Filter className="h-4 w-4 text-gray-400 mr-2"/>
              <select value={category} onChange={(e)=> setCategory(e.target.value)} className="flex-1 bg-transparent outline-none">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/20">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded object-cover"/> : <div className="w-10 h-10 rounded bg-gray-200 dark:bg-gray-700"/>}
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{p.name}</div>
                        <div className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{p.sku}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{p.category}</td>
                  <td className="px-6 py-3 text-right text-gray-700 dark:text-gray-300">${p.price.toFixed(2)}</td>
                  <td className="px-6 py-3 text-right text-gray-700 dark:text-gray-300">{p.stock}</td>
                  <td className="px-6 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="inline-flex items-center px-2 py-1 text-sm text-blue-600 hover:text-blue-700"><Pencil className="h-4 w-4 mr-1"/> Edit</button>
                    <button onClick={() => onDelete(p.id)} className="inline-flex items-center ml-2 px-2 py-1 text-sm text-red-600 hover:text-red-700"><Trash className="h-4 w-4 mr-1"/> Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-6 text-center text-gray-500">No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{editing ? 'Edit Product' : 'New Product'}</h3>
              <button onClick={() => { setShowModal(false); setEditing(null); }} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <form onSubmit={onSubmit} className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Name</label>
                <input name="name" defaultValue={editing?.name} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">SKU</label>
                <input name="sku" defaultValue={editing?.sku} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Description</label>
                <textarea name="description" defaultValue={editing?.description} rows={3} className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Category</label>
                <input name="category" defaultValue={editing?.category} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Price</label>
                <input type="number" step="0.01" name="price" defaultValue={editing?.price} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Stock</label>
                <input type="number" name="stock" defaultValue={editing?.stock} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Image URL</label>
                <input name="imageUrl" defaultValue={editing?.imageUrl} className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-primary-600 text-white">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
