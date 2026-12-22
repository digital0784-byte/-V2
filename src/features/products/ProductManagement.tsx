import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, ProductCategory } from '../../types';
import {
  Plus,
  Search,
  Filter,
  AlertTriangle,
  Edit2,
  Trash2,
  ShoppingCart,
  Check,
  Package,
  Layers,
  Sparkles,
} from 'lucide-react';

export const ProductManagement: React.FC = () => {
  const { products, warehouses, createProduct, updateProduct, addToCart, currency, t } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Construction');
  const [subcategory, setSubcategory] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('Piece');
  const [packageSize, setPackageSize] = useState('1 Unit');
  const [wholesalePrice, setWholesalePrice] = useState(1000);
  const [retailPrice, setRetailPrice] = useState(1200);
  const [taxPercent, setTaxPercent] = useState(15);
  const [moq, setMoq] = useState(10);
  const [stockQuantity, setStockQuantity] = useState(100);
  const [reorderLevel, setReorderLevel] = useState(25);
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id || '');
  const [batchNumber, setBatchNumber] = useState('BATCH-2026-01');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80');

  const categories = ['ALL', 'Construction', 'Food', 'Beverage', 'Agriculture', 'Household', 'Cosmetics'];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory && p.status !== 'ARCHIVED';
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setSku(`SKU-${Date.now().toString().slice(-4)}`);
    setBarcode(`600${Math.floor(100000000 + Math.random() * 900000000)}`);
    setCategory('Construction');
    setSubcategory('Structural Materials');
    setBrand('Ethiopian Industrial Works');
    setDescription('');
    setUnit('50kg Bag');
    setPackageSize('Standard Commercial');
    setWholesalePrice(1200);
    setRetailPrice(1400);
    setTaxPercent(15);
    setMoq(20);
    setStockQuantity(500);
    setReorderLevel(100);
    setWarehouseId(warehouses[0]?.id || '');
    setBatchNumber(`BATCH-2026-${Math.floor(10 + Math.random() * 90)}`);
    setExpiryDate('2027-06-30');
    setImageUrl('https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80');
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSku(p.sku);
    setBarcode(p.barcode);
    setCategory(p.category);
    setSubcategory(p.subcategory || '');
    setBrand(p.brand);
    setDescription(p.description);
    setUnit(p.unit);
    setPackageSize(p.packageSize);
    setWholesalePrice(p.wholesalePrice);
    setRetailPrice(p.retailPrice);
    setTaxPercent(p.taxPercent);
    setMoq(p.moq);
    setStockQuantity(p.stockQuantity);
    setReorderLevel(p.reorderLevel);
    setWarehouseId(p.warehouseId);
    setBatchNumber(p.batchNumber);
    setExpiryDate(p.expiryDate || '');
    setImageUrl(p.imageUrl);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selWh = warehouses.find((w) => w.id === warehouseId) || warehouses[0];

    if (editingProduct) {
      await updateProduct(editingProduct.id, {
        name,
        sku,
        barcode,
        category,
        subcategory,
        brand,
        description,
        unit,
        packageSize,
        wholesalePrice: Number(wholesalePrice),
        retailPrice: Number(retailPrice),
        taxPercent: Number(taxPercent),
        moq: Number(moq),
        reorderLevel: Number(reorderLevel),
        warehouseId,
        warehouseName: selWh?.name || '',
        batchNumber,
        expiryDate,
        imageUrl,
      });
    } else {
      await createProduct({
        name,
        sku,
        barcode,
        category,
        subcategory,
        brand,
        description,
        unit,
        packageSize,
        wholesalePrice: Number(wholesalePrice),
        retailPrice: Number(retailPrice),
        taxPercent: Number(taxPercent),
        moq: Number(moq),
        stockQuantity: Number(stockQuantity),
        reorderLevel: Number(reorderLevel),
        warehouseId,
        warehouseName: selWh?.name || '',
        batchNumber,
        expiryDate,
        imageUrl,
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Archive this product SKU from active catalog?')) {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Product Catalog & SKU Registry
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage multi-tier pricing, barcodes, reorder thresholds, and warehouse assignments
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 bg-white p-3.5 rounded-xl border border-stone-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by product name, SKU, brand, or barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-stone-200 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.map((p) => {
          const isLowStock = p.stockQuantity <= p.reorderLevel;
          return (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* Image and Badges */}
                <div className="relative h-44 bg-stone-100 overflow-hidden">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-white/90 backdrop-blur-xs text-stone-800 rounded shadow-xs">
                      {p.category}
                    </span>
                    {isLowStock && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded shadow-xs flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Low Stock
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-stone-900/80 backdrop-blur-xs text-white px-2 py-0.5 text-[11px] font-mono rounded">
                    SKU: {p.sku}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wide">
                      {p.brand}
                    </span>
                    <span className="text-[11px] text-stone-500 font-mono">
                      MOQ: {p.moq} {p.unit}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-stone-900 line-clamp-2">
                    {p.name}
                  </h3>

                  <p className="text-xs text-stone-500 line-clamp-2">
                    {p.description}
                  </p>

                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-stone-400 font-medium">Wholesale Price</p>
                      <p className="text-sm font-extrabold text-stone-900">
                        {p.wholesalePrice.toLocaleString()} <span className="text-xs font-normal text-stone-500">{currency}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-stone-400 font-medium">Retail Guide</p>
                      <p className="text-xs font-bold text-stone-600">
                        {p.retailPrice.toLocaleString()} {currency}
                      </p>
                    </div>
                  </div>

                  <div className="p-2 bg-stone-50 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Available Stock:</span>
                      <span className={`font-bold ${isLowStock ? 'text-red-700' : 'text-stone-800'}`}>
                        {p.stockQuantity.toLocaleString()} {p.unit}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-stone-400">Warehouse:</span>
                      <span className="text-stone-600 font-medium truncate max-w-[160px]">
                        {p.warehouseName}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => addToCart(p, p.moq)}
                  className="flex-1 py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Order ({p.moq} MOQ)</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(p)}
                    className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    title="Edit Product Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Archive Product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Form Modal (Create or Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-stone-200">
            
            <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  {editingProduct ? 'Edit Product Details' : 'Register New Product in Catalog'}
                </h2>
                <p className="text-xs text-stone-500">
                  Configures SKU, multi-tier pricing, taxes, and warehouse lot
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              
              <div>
                <label className="text-xs font-bold text-stone-700">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Muger OPC 42.5N Structural Cement (50kg)"
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Barcode (EAN-13)</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Construction">Construction</option>
                    <option value="Food">Food</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Household">Household</option>
                    <option value="Cosmetics">Cosmetics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Brand Name</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Unit of Measure</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. 50kg Bag, Carton, Jerrycan"
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Product Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Full specifications, standards (e.g. ES EN 197-1), usage guidelines..."
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Wholesale ({currency})</label>
                  <input
                    type="number"
                    required
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Retail Guide ({currency})</label>
                  <input
                    type="number"
                    required
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">VAT / Tax %</label>
                  <input
                    type="number"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">MOQ (Lot size)</label>
                  <input
                    type="number"
                    value={moq}
                    onChange={(e) => setMoq(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Initial Stock Units</label>
                  <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    disabled={!!editingProduct}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden disabled:bg-stone-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Reorder Alert Level</label>
                  <input
                    type="number"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(Number(e.target.value))}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Assigned Depot</label>
                  <select
                    value={warehouseId}
                    onChange={(e) => setWarehouseId(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700">Batch / Lot Number</label>
                  <input
                    type="text"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700">Product Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
