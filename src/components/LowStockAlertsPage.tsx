import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  AlertOctagon,
  Search,
  PackagePlus,
  Truck,
  CheckCircle2,
  Smartphone,
  Headphones,
  Wrench,
  Printer,
  X,
  Plus,
  Minus,
  ClipboardList,
} from "lucide-react";
import type { NavId } from "./Sidebar";

type ItemType = "Phone" | "Accessory" | "Repair Part";
type SeverityFilter = "All" | "Out of Stock" | "Low Stock";

interface AlertItem {
  id: string;
  name: string;
  brand: string;
  skuOrModel: string;
  type: ItemType;
  supplier: string;
  supplierPhone: string;
  currentStock: number;
  minStock: number;
  suggestedQty: number;
  buyPrice: number;
  lastSoldDate: string;
}

interface LowStockAlertsPageProps {
  onNavigate?: (page: NavId) => void;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_ALERTS: AlertItem[] = [
  {
    id: "al-1",
    name: "Galaxy S25 Ultra (512GB)",
    brand: "Samsung",
    skuOrModel: "SM-S938B",
    type: "Phone",
    supplier: "Excel Telecom BD",
    supplierPhone: "01711-223344",
    currentStock: 2,
    minStock: 4,
    suggestedQty: 5,
    buyPrice: 129000,
    lastSoldDate: "2026-12-17",
  },
  {
    id: "al-2",
    name: "Pixel 9 (128GB)",
    brand: "Google",
    skuOrModel: "G-PIX9-128",
    type: "Phone",
    supplier: "Motalib Plaza Imports",
    supplierPhone: "01819-556677",
    currentStock: 2,
    minStock: 3,
    suggestedQty: 4,
    buyPrice: 74000,
    lastSoldDate: "2026-12-16",
  },
  {
    id: "al-3",
    name: "Original Battery (BLPA05) — OnePlus 11R",
    brand: "OnePlus Parts",
    skuOrModel: "PART-OP11R-BAT",
    type: "Repair Part",
    supplier: "Dhaka Mobile Parts Hub",
    supplierPhone: "01911-887766",
    currentStock: 0,
    minStock: 3,
    suggestedQty: 6,
    buyPrice: 1850,
    lastSoldDate: "2026-12-15",
  },
  {
    id: "al-4",
    name: "MagSafe Silicone Case (iPhone 16 Pro)",
    brand: "Apple",
    skuOrModel: "SKU-APL-CASE16",
    type: "Accessory",
    supplier: "Gadget Wholesale BD",
    supplierPhone: "01677-334455",
    currentStock: 3,
    minStock: 6,
    suggestedQty: 12,
    buyPrice: 950,
    lastSoldDate: "2026-12-17",
  },
  {
    id: "al-5",
    name: "iPhone 14 Pro Max OLED Display",
    brand: "Apple Parts",
    skuOrModel: "PART-IP14PM-OLED",
    type: "Repair Part",
    supplier: "Dhaka Mobile Parts Hub",
    supplierPhone: "01911-887766",
    currentStock: 1,
    minStock: 3,
    suggestedQty: 4,
    buyPrice: 14500,
    lastSoldDate: "2026-12-14",
  },
  {
    id: "al-6",
    name: "Anker USB-C to Lightning Braided Cable",
    brand: "Anker",
    skuOrModel: "SKU-ANK-UCL",
    type: "Accessory",
    supplier: "Gadget Wholesale BD",
    supplierPhone: "01677-334455",
    currentStock: 0,
    minStock: 10,
    suggestedQty: 20,
    buyPrice: 650,
    lastSoldDate: "2026-12-16",
  },
];

export const LowStockAlertsPage: React.FC<LowStockAlertsPageProps> = ({
  onNavigate,
}) => {
  const [items, setItems] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "al-1",
    "al-3",
    "al-6",
  ]);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | ItemType>("All");

  // Feedback Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // PO Modal
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);

  // Active low-stock alerts (only items where currentStock <= minStock)
  const activeAlerts = useMemo(
    () => items.filter((i) => i.currentStock <= i.minStock),
    [items],
  );

  // Summary Stats
  const stats = useMemo(() => {
    const outOfStock = activeAlerts.filter((i) => i.currentStock === 0).length;
    const lowStock = activeAlerts.filter((i) => i.currentStock > 0).length;
    const selectedItems = activeAlerts.filter((i) =>
      selectedIds.includes(i.id),
    );
    const estRestockCost = selectedItems.reduce(
      (sum, i) => sum + i.buyPrice * i.suggestedQty,
      0,
    );

    return {
      totalAlerts: activeAlerts.length,
      outOfStock,
      lowStock,
      selectedCount: selectedItems.length,
      estRestockCost,
    };
  }, [activeAlerts, selectedIds]);

  // Filtered Alerts
  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeAlerts.filter((item) => {
      if (severityFilter === "Out of Stock" && item.currentStock !== 0)
        return false;
      if (severityFilter === "Low Stock" && item.currentStock === 0)
        return false;
      if (typeFilter !== "All" && item.type !== typeFilter) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.skuOrModel.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q)
      );
    });
  }, [activeAlerts, searchQuery, severityFilter, typeFilter]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Toggle Selection
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredAlerts.map((i) => i.id);
    const allVisibleSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedIds.includes(id));

    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  // Adjust Reorder Quantity
  const updateReorderQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, suggestedQty: Math.max(1, item.suggestedQty + delta) }
          : item,
      ),
    );
  };

  // Receive Stock Immediately (clears alert once currentStock > minStock)
  const handleQuickRestock = (item: AlertItem) => {
    setItems((prev) =>
      prev.map((x) =>
        x.id === item.id
          ? { ...x, currentStock: x.currentStock + x.suggestedQty }
          : x,
      ),
    );
    setSelectedIds((prev) => prev.filter((id) => id !== item.id));
    showToast(`Restocked ${item.name} (+${item.suggestedQty} units)`);
  };

  // Receive All Selected Items from PO Modal
  const handleReceivePoAll = () => {
    const selectedSet = new Set(selectedIds);
    setItems((prev) =>
      prev.map((item) =>
        selectedSet.has(item.id)
          ? { ...item, currentStock: item.currentStock + item.suggestedQty }
          : item,
      ),
    );
    showToast(
      `Received stock for ${stats.selectedCount} item(s). Alerts updated!`,
    );
    setSelectedIds([]);
    setIsPoModalOpen(false);
  };

  const selectedPoItems = useMemo(
    () => activeAlerts.filter((i) => selectedIds.includes(i.id)),
    [activeAlerts, selectedIds],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Low Stock Alerts
          </h1>
          <p className="text-sm text-slate-500">
            Monitor critical stock shortages and generate supplier restock
            orders
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate?.("suppliers")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Truck className="h-4 w-4 text-slate-500" />
            Suppliers
          </button>

          <button
            type="button"
            disabled={stats.selectedCount === 0}
            onClick={() => setIsPoModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ClipboardList className="h-4 w-4" />
            Create Purchase Order ({stats.selectedCount})
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="rounded p-1 hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Out of Stock
            </span>
            <AlertOctagon className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {stats.outOfStock} Items
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Immediate reorder needed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Low Stock Warning
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.lowStock} Items
          </p>
          <p className="mt-1 text-xs text-slate-500">
            At or below min threshold
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Queued for Reorder
            </span>
            <PackagePlus className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.selectedCount} Selected
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ready for supplier PO sheet
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Est. Reorder Budget
            </span>
            <Truck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.estRestockCost)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Based on selected quantities
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between print:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search low-stock items, SKU, or supplier..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "All" | ItemType)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Phone">Mobile Phones</option>
            <option value="Accessory">Accessories</option>
            <option value="Repair Part">Repair Parts</option>
          </select>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(["All", "Out of Stock", "Low Stock"] as SeverityFilter[]).map(
              (sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                    severityFilter === sev
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {sev}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm print:hidden">
        {activeAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-500" />
            <h3 className="text-base font-bold text-slate-900">
              All Stock Levels Are Healthy!
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Every phone, accessory, and repair part is above its minimum
              threshold.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={
                        filteredAlerts.length > 0 &&
                        filteredAlerts.every((i) => selectedIds.includes(i.id))
                      }
                      onChange={toggleSelectAll}
                      aria-label="Select all visible alerts"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-4 py-3.5 font-semibold">Item & Type</th>
                  <th className="px-4 py-3.5 font-semibold">Stock Level</th>
                  <th className="px-4 py-3.5 font-semibold">Supplier</th>
                  <th className="px-4 py-3.5 font-semibold">Reorder Qty</th>
                  <th className="px-4 py-3.5 font-semibold">Est. Cost</th>
                  <th className="px-4 py-3.5 text-right font-semibold">
                    Quick Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAlerts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No low-stock items match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map((item) => {
                    const isOut = item.currentStock === 0;
                    const ratioPct = Math.min(
                      100,
                      Math.round((item.currentStock / item.minStock) * 100),
                    );
                    const isSelected = selectedIds.includes(item.id);

                    return (
                      <tr
                        key={item.id}
                        className={
                          isSelected
                            ? "bg-indigo-50/30 hover:bg-indigo-50/50"
                            : "hover:bg-slate-50/70"
                        }
                      >
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(item.id)}
                            aria-label={`Select ${item.name}`}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                item.type === "Phone"
                                  ? "bg-indigo-50 text-indigo-600"
                                  : item.type === "Repair Part"
                                    ? "bg-amber-50 text-amber-600"
                                    : "bg-sky-50 text-sky-600"
                              }`}
                            >
                              {item.type === "Phone" ? (
                                <Smartphone className="h-4 w-4" />
                              ) : item.type === "Repair Part" ? (
                                <Wrench className="h-4 w-4" />
                              ) : (
                                <Headphones className="h-4 w-4" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {item.brand} •{" "}
                                <span className="font-mono">
                                  {item.skuOrModel}
                                </span>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="w-32 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span
                                className={`font-bold ${
                                  isOut ? "text-red-600" : "text-amber-700"
                                }`}
                              >
                                {isOut
                                  ? "0 left (OUT)"
                                  : `${item.currentStock} left`}
                              </span>
                              <span className="text-slate-400">
                                Min {item.minStock}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                style={{ width: `${ratioPct}%` }}
                                className={`h-full rounded-full ${
                                  isOut ? "bg-red-500" : "bg-amber-500"
                                }`}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-semibold text-slate-800">
                            {item.supplier}
                          </p>
                          <p className="text-xs text-slate-400">
                            {item.supplierPhone}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateReorderQty(item.id, -1)}
                              className="rounded p-0.5 text-slate-600 hover:bg-slate-100"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-slate-900">
                              {item.suggestedQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateReorderQty(item.id, 1)}
                              className="rounded p-0.5 text-slate-600 hover:bg-slate-100"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>

                        <td className="px-4 py-4 font-bold text-slate-900">
                          {formatBDT(item.buyPrice * item.suggestedQty)}
                        </td>

                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleQuickRestock(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <PackagePlus className="h-3.5 w-3.5" />
                            Restock +{item.suggestedQty}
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
      </div>

      {/* Purchase Order Summary Modal */}
      {isPoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Purchase Order / Restock Sheet
                </h3>
                <p className="text-xs text-slate-500">
                  Review selected items to send to suppliers or receive stock
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPoModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Printable PO Body */}
            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-xs text-slate-600">
                <div>
                  <p className="text-base font-bold text-slate-900">
                    SmartZone Mobile — Purchase Order
                  </p>
                  <p>Generated: {new Date().toLocaleDateString("en-BD")}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-semibold text-slate-900">
                    PO-{new Date().getFullYear()}-
                    {String(Math.floor(100 + Math.random() * 900))}
                  </p>
                  <p>{selectedPoItems.length} Line Items</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Item</th>
                      <th className="px-3 py-2.5">Supplier</th>
                      <th className="px-3 py-2.5 text-center">Order Qty</th>
                      <th className="px-3 py-2.5 text-right">Unit Cost</th>
                      <th className="px-3 py-2.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedPoItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {item.skuOrModel}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {item.supplier}
                        </td>
                        <td className="px-3 py-2.5 text-center font-bold">
                          {item.suggestedQty}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          {formatBDT(item.buyPrice)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                          {formatBDT(item.buyPrice * item.suggestedQty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end border-t border-slate-200 pt-3">
                <div className="text-right">
                  <p className="text-xs text-slate-500">Total Estimated Cost</p>
                  <p className="text-xl font-bold text-indigo-700">
                    {formatBDT(stats.estRestockCost)}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 flex flex-wrap justify-end gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                Print PO
              </button>
              <button
                type="button"
                onClick={handleReceivePoAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark All as Received
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
