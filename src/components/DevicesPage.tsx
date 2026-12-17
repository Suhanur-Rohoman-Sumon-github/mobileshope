import React, { useMemo, useState } from "react";
import {
  Smartphone,
  Search,
  Plus,
  Barcode,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
  AlertTriangle,
  ShieldCheck,
  ShoppingCart,
  Banknote,
  TrendingUp,
  Layers,
} from "lucide-react";
import type { NavId } from "./Sidebar";

type DeviceCondition = "Brand New" | "Pre-Owned";

interface PhoneDevice {
  id: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  condition: DeviceCondition;
  warranty: string;
  buyPrice: number;
  sellPrice: number;
  minStock: number;
  imeis: string[];
}

interface DevicesPageProps {
  onNavigate?: (page: NavId) => void;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_DEVICES: PhoneDevice[] = [
  {
    id: "dev-1",
    brand: "Apple",
    model: "iPhone 16 Pro",
    variant: "256GB",
    color: "Desert Titanium",
    condition: "Brand New",
    warranty: "12 Months Official",
    buyPrice: 138000,
    sellPrice: 149500,
    minStock: 3,
    imeis: [
      "359821094412890",
      "359821094412891",
      "359821094412892",
      "359821094412893",
    ],
  },
  {
    id: "dev-2",
    brand: "Samsung",
    model: "Galaxy S25 Ultra",
    variant: "12GB / 512GB",
    color: "Titanium Black",
    condition: "Brand New",
    warranty: "12 Months Official",
    buyPrice: 129000,
    sellPrice: 142000,
    minStock: 3,
    imeis: ["354120987731204", "354120987731205"],
  },
  {
    id: "dev-3",
    brand: "Xiaomi",
    model: "Redmi Note 14 Pro",
    variant: "8GB / 256GB",
    color: "Midnight Black",
    condition: "Brand New",
    warranty: "12 Months Brand",
    buyPrice: 31500,
    sellPrice: 35990,
    minStock: 4,
    imeis: [
      "867123059918432",
      "867123059918433",
      "867123059918434",
      "867123059918435",
      "867123059918436",
    ],
  },
  {
    id: "dev-4",
    brand: "Google",
    model: "Pixel 9",
    variant: "12GB / 128GB",
    color: "Obsidian",
    condition: "Brand New",
    warranty: "7 Days Replacement",
    buyPrice: 74000,
    sellPrice: 82500,
    minStock: 3,
    imeis: ["356991042218771", "356991042218772"],
  },
  {
    id: "dev-5",
    brand: "OnePlus",
    model: "OnePlus 13R",
    variant: "12GB / 256GB",
    color: "Astral Trail",
    condition: "Brand New",
    warranty: "12 Months Shop",
    buyPrice: 54000,
    sellPrice: 60500,
    minStock: 3,
    imeis: [
      "864002198811001",
      "864002198811002",
      "864002198811003",
      "864002198811004",
    ],
  },
  {
    id: "dev-6",
    brand: "Apple",
    model: "iPhone 14 Pro",
    variant: "128GB (BH 91%)",
    color: "Deep Purple",
    condition: "Pre-Owned",
    warranty: "15 Days Shop",
    buyPrice: 78000,
    sellPrice: 87000,
    minStock: 2,
    imeis: ["351188092341110", "351188092341111"],
  },
];

export const DevicesPage: React.FC<DevicesPageProps> = ({ onNavigate }) => {
  const [devices, setDevices] = useState<PhoneDevice[]>(INITIAL_DEVICES);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("All");
  const [conditionFilter, setConditionFilter] = useState<
    "All" | DeviceCondition
  >("All");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // IMEI Manager Modal
  const [imeiDeviceId, setImeiDeviceId] = useState<string | null>(null);
  const [newImeiInput, setNewImeiInput] = useState("");
  const [copiedImei, setCopiedImei] = useState<string | null>(null);

  // Add / Edit Device Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formBrand, setFormBrand] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formVariant, setFormVariant] = useState("");
  const [formColor, setFormColor] = useState("");
  const [formCondition, setFormCondition] =
    useState<DeviceCondition>("Brand New");
  const [formWarranty, setFormWarranty] = useState("12 Months Official");
  const [formBuyPrice, setFormBuyPrice] = useState("");
  const [formSellPrice, setFormSellPrice] = useState("");
  const [formMinStock, setFormMinStock] = useState("3");
  const [formImeisText, setFormImeisText] = useState("");

  // Dynamic Brand List
  const brands = useMemo(() => {
    const unique = Array.from(new Set(devices.map((d) => d.brand)));
    return ["All", ...unique];
  }, [devices]);

  // Summary Stats
  const stats = useMemo(() => {
    const totalModels = devices.length;
    const totalUnits = devices.reduce((sum, d) => sum + d.imeis.length, 0);
    const totalValue = devices.reduce(
      (sum, d) => sum + d.buyPrice * d.imeis.length,
      0,
    );
    const potentialProfit = devices.reduce(
      (sum, d) => sum + (d.sellPrice - d.buyPrice) * d.imeis.length,
      0,
    );
    const lowStockCount = devices.filter(
      (d) => d.imeis.length <= d.minStock,
    ).length;

    return {
      totalModels,
      totalUnits,
      totalValue,
      potentialProfit,
      lowStockCount,
    };
  }, [devices]);

  // Filtered Devices
  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return devices.filter((d) => {
      if (brandFilter !== "All" && d.brand !== brandFilter) return false;
      if (conditionFilter !== "All" && d.condition !== conditionFilter)
        return false;
      if (lowStockOnly && d.imeis.length > d.minStock) return false;

      if (!q) return true;
      return (
        d.model.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.variant.toLowerCase().includes(q) ||
        d.color.toLowerCase().includes(q) ||
        d.imeis.some((imei) => imei.toLowerCase().includes(q))
      );
    });
  }, [devices, searchQuery, brandFilter, conditionFilter, lowStockOnly]);

  const activeImeiDevice = useMemo(
    () => devices.find((d) => d.id === imeiDeviceId) ?? null,
    [devices, imeiDeviceId],
  );

  // Open Add / Edit Modal
  const openAddModal = () => {
    setEditingId(null);
    setFormBrand("");
    setFormModel("");
    setFormVariant("");
    setFormColor("");
    setFormCondition("Brand New");
    setFormWarranty("12 Months Official");
    setFormBuyPrice("");
    setFormSellPrice("");
    setFormMinStock("3");
    setFormImeisText("");
    setIsFormOpen(true);
  };

  const openEditModal = (device: PhoneDevice) => {
    setEditingId(device.id);
    setFormBrand(device.brand);
    setFormModel(device.model);
    setFormVariant(device.variant);
    setFormColor(device.color);
    setFormCondition(device.condition);
    setFormWarranty(device.warranty);
    setFormBuyPrice(String(device.buyPrice));
    setFormSellPrice(String(device.sellPrice));
    setFormMinStock(String(device.minStock));
    setFormImeisText(device.imeis.join("\n"));
    setIsFormOpen(true);
  };

  const handleSaveDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBrand.trim() || !formModel.trim()) return;

    const parsedImeis = Array.from(
      new Set(
        formImeisText
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    );

    const payload: PhoneDevice = {
      id: editingId ?? `dev-${Date.now()}`,
      brand: formBrand.trim(),
      model: formModel.trim(),
      variant: formVariant.trim() || "Standard",
      color: formColor.trim() || "Default",
      condition: formCondition,
      warranty: formWarranty.trim() || "Shop Warranty",
      buyPrice: Math.max(0, Number(formBuyPrice) || 0),
      sellPrice: Math.max(0, Number(formSellPrice) || 0),
      minStock: Math.max(1, Number(formMinStock) || 1),
      imeis: parsedImeis,
    };

    if (editingId) {
      setDevices((prev) => prev.map((d) => (d.id === editingId ? payload : d)));
    } else {
      setDevices((prev) => [payload, ...prev]);
    }

    setIsFormOpen(false);
  };

  const handleDeleteDevice = (id: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
    if (imeiDeviceId === id) setImeiDeviceId(null);
  };

  // IMEI Modal Actions
  const handleAddImei = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newImeiInput.trim();
    if (!cleaned || !activeImeiDevice) return;
    if (activeImeiDevice.imeis.includes(cleaned)) return;

    setDevices((prev) =>
      prev.map((d) =>
        d.id === activeImeiDevice.id
          ? { ...d, imeis: [...d.imeis, cleaned] }
          : d,
      ),
    );
    setNewImeiInput("");
  };

  const handleRemoveImei = (deviceId: string, imei: string) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? { ...d, imeis: d.imeis.filter((item) => item !== imei) }
          : d,
      ),
    );
  };

  const handleCopyImei = (imei: string) => {
    navigator.clipboard?.writeText(imei);
    setCopiedImei(imei);
    setTimeout(() => setCopiedImei(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mobile Phones</h1>
          <p className="text-sm text-slate-500">
            Manage smartphone models, variants, pricing, and individual IMEIs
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
            Add Mobile Phone
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Models Listed
            </span>
            <Layers className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalModels} Models
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {brands.length - 1} brands
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Units (IMEI)
            </span>
            <Smartphone className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalUnits} Units
          </p>
          <p className="mt-1 text-xs text-slate-500">100% IMEI-tracked stock</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Stock Purchase Value
            </span>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.totalValue)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            Est. Margin: {formatBDT(stats.potentialProfit)}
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
              Low Stock Models
            </span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.lowStockCount} Models
          </p>
          <p className="mt-1 text-xs font-medium text-red-600">
            {lowStockOnly
              ? "Showing low stock only (click to reset)"
              : "Click to filter low stock"}
          </p>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by model, variant, color, or 15-digit IMEI..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Brand Select */}
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === "All" ? "All Brands" : b}
              </option>
            ))}
          </select>

          {/* Condition Filter */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(["All", "Brand New", "Pre-Owned"] as const).map((cond) => (
              <button
                key={cond}
                type="button"
                onClick={() => setConditionFilter(cond)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  conditionFilter === cond
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cond}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Devices Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Device & Variant</th>
                <th className="px-5 py-3.5 font-semibold">
                  Condition & Warranty
                </th>
                <th className="px-5 py-3.5 font-semibold">Buy / Sell Price</th>
                <th className="px-5 py-3.5 font-semibold">Stock & IMEIs</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDevices.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No mobile phones match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredDevices.map((device) => {
                  const stockCount = device.imeis.length;
                  const margin = device.sellPrice - device.buyPrice;
                  const isLow = stockCount > 0 && stockCount <= device.minStock;
                  const isOut = stockCount === 0;

                  return (
                    <tr key={device.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Smartphone className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {device.brand} {device.model}
                            </p>
                            <p className="text-xs text-slate-500">
                              {device.variant} • {device.color}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            device.condition === "Brand New"
                              ? "bg-sky-100 text-sky-700"
                              : "bg-purple-100 text-purple-700"
                          }`}
                        >
                          {device.condition}
                        </span>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          {device.warranty}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(device.sellPrice)}
                        </p>
                        <p className="text-xs text-slate-500">
                          Buy: {formatBDT(device.buyPrice)} •{" "}
                          <span className="font-medium text-emerald-600">
                            +{formatBDT(margin)}
                          </span>
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isOut
                                ? "bg-red-100 text-red-700"
                                : isLow
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {stockCount} {stockCount === 1 ? "Unit" : "Units"}
                            {isOut ? " (Out)" : isLow ? " (Low)" : ""}
                          </span>

                          <button
                            type="button"
                            onClick={() => setImeiDeviceId(device.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200"
                          >
                            <Barcode className="h-3.5 w-3.5" />
                            Manage IMEIs ({stockCount})
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(device)}
                            title="Edit Device"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDevice(device.id)}
                            title="Delete Device"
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

      {/* IMEI Manager Modal */}
      {activeImeiDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  IMEI Stock — {activeImeiDevice.brand} {activeImeiDevice.model}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeImeiDevice.variant} • {activeImeiDevice.color} (
                  {activeImeiDevice.imeis.length} in stock)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImeiDeviceId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Add New IMEI Form */}
            <form onSubmit={handleAddImei} className="mb-4 flex gap-2">
              <input
                type="text"
                value={newImeiInput}
                onChange={(e) => setNewImeiInput(e.target.value)}
                placeholder="Scan or type 15-digit IMEI..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>

            {/* IMEI List */}
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {activeImeiDevice.imeis.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                  No IMEIs in stock. Add an IMEI above to restock this model.
                </p>
              ) : (
                activeImeiDevice.imeis.map((imei, index) => (
                  <div
                    key={imei}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-semibold text-slate-400">
                        #{index + 1}
                      </span>
                      <span className="font-mono text-sm font-medium text-slate-800">
                        {imei}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyImei(imei)}
                        title="Copy IMEI"
                        className="rounded p-1 text-slate-500 hover:bg-white hover:text-indigo-600"
                      >
                        {copiedImei === imei ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveImei(activeImeiDevice.id, imei)
                        }
                        title="Remove IMEI"
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Device Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Mobile Phone" : "Add New Mobile Phone"}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDevice} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brand
                  </label>
                  <input
                    required
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Apple, Samsung, Xiaomi..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Model Name
                  </label>
                  <input
                    required
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="iPhone 16 Pro, S25 Ultra..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    RAM / Storage Variant
                  </label>
                  <input
                    type="text"
                    value={formVariant}
                    onChange={(e) => setFormVariant(e.target.value)}
                    placeholder="e.g., 8GB / 256GB"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Color
                  </label>
                  <input
                    type="text"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    placeholder="e.g., Titanium Black"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Condition
                  </label>
                  <select
                    value={formCondition}
                    onChange={(e) =>
                      setFormCondition(e.target.value as DeviceCondition)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Pre-Owned">Pre-Owned</option>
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
                    placeholder="12 Months Official"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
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
                    Min Stock Alert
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  IMEI Numbers (one per line or comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={formImeisText}
                  onChange={(e) => setFormImeisText(e.target.value)}
                  placeholder={"359821094412890\n359821094412891"}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {editingId ? "Update Device" : "Save Device"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
