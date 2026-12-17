import React, { useMemo, useState } from "react";
import {
  Headphones,
  Search,
  Plus,
  Minus,
  Barcode,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  Banknote,
  TrendingUp,
  ShoppingCart,
  Wrench,
  Package,
  ShieldCheck,
} from "lucide-react";
import type { NavId } from "./Sidebar";

type AccessoryCategory =
  | "Chargers & Cables"
  | "Cases & Glass"
  | "Audio & Power"
  | "Repair Parts";

interface AccessoryItem {
  id: string;
  name: string;
  brand: string;
  sku: string;
  category: AccessoryCategory;
  compatibility: string;
  warranty: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
}

interface AccessoriesPageProps {
  onNavigate?: (page: NavId) => void;
}

const CATEGORIES: AccessoryCategory[] = [
  "Chargers & Cables",
  "Cases & Glass",
  "Audio & Power",
  "Repair Parts",
];

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_ACCESSORIES: AccessoryItem[] = [
  {
    id: "acc-1",
    name: "Anker 45W GaN Fast Charger",
    brand: "Anker",
    sku: "SKU-ANK-45W",
    category: "Chargers & Cables",
    compatibility: "Universal USB-C / PD",
    warranty: "6 Months Official",
    buyPrice: 1650,
    sellPrice: 2350,
    stock: 24,
    minStock: 8,
  },
  {
    id: "acc-2",
    name: "MagSafe Silicone Case",
    brand: "Apple",
    sku: "SKU-APL-CASE16",
    category: "Cases & Glass",
    compatibility: "iPhone 16 Pro / Pro Max",
    warranty: "No Warranty",
    buyPrice: 950,
    sellPrice: 1600,
    stock: 3,
    minStock: 6,
  },
  {
    id: "acc-3",
    name: "Baseus 20000mAh 22.5W Power Bank",
    brand: "Baseus",
    sku: "SKU-BAS-PB20",
    category: "Audio & Power",
    compatibility: "Universal Smartphones",
    warranty: "6 Months Warranty",
    buyPrice: 2450,
    sellPrice: 3200,
    stock: 12,
    minStock: 5,
  },
  {
    id: "acc-4",
    name: "AirPods Pro (2nd Gen) USB-C",
    brand: "Apple",
    sku: "SKU-APL-APP2",
    category: "Audio & Power",
    compatibility: "iOS / Bluetooth",
    warranty: "12 Months Official",
    buyPrice: 25500,
    sellPrice: 28500,
    stock: 4,
    minStock: 3,
  },
  {
    id: "acc-5",
    name: "OLED Display Assembly (Original Pulled)",
    brand: "Apple Parts",
    sku: "PART-IP14PM-OLED",
    category: "Repair Parts",
    compatibility: "iPhone 14 Pro Max",
    warranty: "7 Days Testing",
    buyPrice: 14500,
    sellPrice: 18500,
    stock: 2,
    minStock: 3,
  },
  {
    id: "acc-6",
    name: "Charging Port Sub-Board",
    brand: "Samsung Parts",
    sku: "PART-SAM-A55-CC",
    category: "Repair Parts",
    compatibility: "Samsung Galaxy A55 5G",
    warranty: "30 Days Service",
    buyPrice: 450,
    sellPrice: 1200,
    stock: 9,
    minStock: 4,
  },
  {
    id: "acc-7",
    name: "9D Edge-to-Edge Tempered Glass",
    brand: "Generic",
    sku: "SKU-GLS-9D",
    category: "Cases & Glass",
    compatibility: "Multi-Model (iPhone / Xiaomi)",
    warranty: "No Warranty",
    buyPrice: 80,
    sellPrice: 350,
    stock: 45,
    minStock: 15,
  },
  {
    id: "acc-8",
    name: "Original Battery (BLPA05)",
    brand: "OnePlus Parts",
    sku: "PART-OP11R-BAT",
    category: "Repair Parts",
    compatibility: "OnePlus 11R",
    warranty: "3 Months Replacement",
    buyPrice: 1850,
    sellPrice: 3200,
    stock: 0,
    minStock: 3,
  },
];

export const AccessoriesPage: React.FC<AccessoriesPageProps> = ({
  onNavigate,
}) => {
  const [items, setItems] = useState<AccessoryItem[]>(INITIAL_ACCESSORIES);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | AccessoryCategory
  >("All");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formCategory, setFormCategory] =
    useState<AccessoryCategory>("Chargers & Cables");
  const [formCompatibility, setFormCompatibility] = useState("");
  const [formWarranty, setFormWarranty] = useState("6 Months Warranty");
  const [formBuyPrice, setFormBuyPrice] = useState("");
  const [formSellPrice, setFormSellPrice] = useState("");
  const [formStock, setFormStock] = useState("10");
  const [formMinStock, setFormMinStock] = useState("5");

  // Summary Stats
  const stats = useMemo(() => {
    const totalSkus = items.length;
    const totalUnits = items.reduce((sum, i) => sum + i.stock, 0);
    const totalCostValue = items.reduce(
      (sum, i) => sum + i.buyPrice * i.stock,
      0,
    );
    const potentialProfit = items.reduce(
      (sum, i) => sum + (i.sellPrice - i.buyPrice) * i.stock,
      0,
    );
    const repairPartsCount = items
      .filter((i) => i.category === "Repair Parts")
      .reduce((sum, i) => sum + i.stock, 0);
    const alertCount = items.filter((i) => i.stock <= i.minStock).length;

    return {
      totalSkus,
      totalUnits,
      totalCostValue,
      potentialProfit,
      repairPartsCount,
      alertCount,
    };
  }, [items]);

  // Filtered List
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter)
        return false;
      if (lowStockOnly && item.stock > item.minStock) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.compatibility.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter, lowStockOnly]);

  // Stock Adjuster
  const adjustStock = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item,
      ),
    );
  };

  // Modal Handlers
  const openAddModal = () => {
    setEditingId(null);
    setFormName("");
    setFormBrand("");
    setFormSku("");
    setFormCategory("Chargers & Cables");
    setFormCompatibility("");
    setFormWarranty("6 Months Warranty");
    setFormBuyPrice("");
    setFormSellPrice("");
    setFormStock("10");
    setFormMinStock("5");
    setIsModalOpen(true);
  };

  const openEditModal = (item: AccessoryItem) => {
    setEditingId(item.id);
    setFormName(item.name);
    setFormBrand(item.brand);
    setFormSku(item.sku);
    setFormCategory(item.category);
    setFormCompatibility(item.compatibility);
    setFormWarranty(item.warranty);
    setFormBuyPrice(String(item.buyPrice));
    setFormSellPrice(String(item.sellPrice));
    setFormStock(String(item.stock));
    setFormMinStock(String(item.minStock));
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSku.trim()) return;

    const payload: AccessoryItem = {
      id: editingId ?? `acc-${Date.now()}`,
      name: formName.trim(),
      brand: formBrand.trim() || "Generic",
      sku: formSku.trim().toUpperCase(),
      category: formCategory,
      compatibility: formCompatibility.trim() || "Universal",
      warranty: formWarranty.trim() || "No Warranty",
      buyPrice: Math.max(0, Number(formBuyPrice) || 0),
      sellPrice: Math.max(0, Number(formSellPrice) || 0),
      stock: Math.max(0, Number(formStock) || 0),
      minStock: Math.max(1, Number(formMinStock) || 1),
    };

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? payload : item)),
      );
    } else {
      setItems((prev) => [payload, ...prev]);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Accessories & Parts
          </h1>
          <p className="text-sm text-slate-500">
            Track chargers, cases, audio gear, and mobile repair spare parts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate?.("pos")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ShoppingCart className="h-4 w-4 text-indigo-600" />
            Sell in POS
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Item / Part
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Stock Quantity
            </span>
            <Package className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalUnits} Units
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {stats.totalSkus} SKUs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Repair Parts Stock
            </span>
            <Wrench className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.repairPartsCount} Parts
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Displays, batteries & ICs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Inventory Value
            </span>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.totalCostValue)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            Est. Profit: {formatBDT(stats.potentialProfit)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLowStockOnly((prev) => !prev)}
          className={`rounded-xl border p-4 text-left shadow-sm transition ${
            lowStockOnly
              ? "border-red-400 bg-red-50/60 ring-2 ring-red-100"
              : "border-slate-200 bg-white hover:border-red-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Restock Alerts
            </span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.alertCount} SKUs
          </p>
          <p className="mt-1 text-xs font-medium text-red-600">
            {lowStockOnly
              ? "Showing alerts only (click to reset)"
              : "Click to filter low & out-of-stock"}
          </p>
        </button>
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by item name, SKU, brand, or compatible model..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {(["All", ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Accessories & Parts Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">
                  Item & Compatibility
                </th>
                <th className="px-5 py-3.5 font-semibold">SKU & Category</th>
                <th className="px-5 py-3.5 font-semibold">Buy / Sell Price</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Stock Adjust</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No accessories or parts match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isOut = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock <= item.minStock;
                  const margin = item.sellPrice - item.buyPrice;
                  const isPart = item.category === "Repair Parts";

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                              isPart
                                ? "bg-amber-50 text-amber-600"
                                : "bg-sky-50 text-sky-600"
                            }`}
                          >
                            {isPart ? (
                              <Wrench className="h-5 w-5" />
                            ) : (
                              <Headphones className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.brand} • {item.compatibility}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                          <Barcode className="h-3.5 w-3.5 text-slate-400" />
                          {item.sku}
                        </span>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {item.category}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(item.sellPrice)}
                        </p>
                        <p className="text-xs text-slate-500">
                          Buy: {formatBDT(item.buyPrice)} •{" "}
                          <span className="font-medium text-emerald-600">
                            +{formatBDT(margin)}
                          </span>
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          {item.warranty}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isOut
                              ? "bg-red-100 text-red-700"
                              : isLow
                                ? "bg-amber-100 text-amber-700"
                                : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {isOut
                            ? "Out of Stock"
                            : isLow
                              ? `Low (Min ${item.minStock})`
                              : "In Stock"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, -1)}
                            disabled={item.stock === 0}
                            aria-label={`Decrease stock for ${item.name}`}
                            className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-bold text-slate-900">
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, 1)}
                            aria-label={`Increase stock for ${item.name}`}
                            className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-100"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, 5)}
                            title="Quick Restock +5"
                            className="ml-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            +5
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit Item"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete Item"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Accessory / Part" : "Add Accessory / Part"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Item / Part Name
                </label>
                <input
                  required
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Anker 30W Charger or iPhone 15 Display"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Anker, Baseus, Apple Parts..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    SKU / Barcode
                  </label>
                  <input
                    required
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="SKU-ANK-30W"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as AccessoryCategory)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Warranty
                  </label>
                  <input
                    type="text"
                    value={formWarranty}
                    onChange={(e) => setFormWarranty(e.target.value)}
                    placeholder="6 Months Warranty"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Compatible Models
                </label>
                <input
                  type="text"
                  value={formCompatibility}
                  onChange={(e) => setFormCompatibility(e.target.value)}
                  placeholder="e.g., Universal USB-C, iPhone 16 Pro, Samsung A55"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Buy Price (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formBuyPrice}
                    onChange={(e) => setFormBuyPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Sell Price (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formSellPrice}
                    onChange={(e) => setFormSellPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Min Alert
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {editingId ? "Update Item" : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
