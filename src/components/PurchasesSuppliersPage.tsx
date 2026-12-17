import React, { useMemo, useState } from "react";
import {
  Truck,
  ClipboardList,
  Search,
  Plus,
  Banknote,
  AlertCircle,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  Building2,
  X,
  Trash2,
  PackageCheck,
} from "lucide-react";

type ActiveTab = "purchases" | "suppliers";
type PoStatus = "Received" | "Pending" | "Partial Paid";
type SupplierCategory = "Smartphones" | "Accessories" | "Repair Parts";

interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  address: string;
  category: SupplierCategory;
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  date: string;
  supplierId: string;
  supplierName: string;
  itemsSummary: string;
  totalQty: number;
  totalCost: number;
  paidAmount: number;
  status: PoStatus;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: "sup-1",
    name: "Executive Machines Dist.",
    contactPerson: "Arifur Rahman",
    phone: "01711-889900",
    address: "Gulshan-1, Dhaka",
    category: "Smartphones",
  },
  {
    id: "sup-2",
    name: "Excel Telecom BD",
    contactPerson: "Kamrul Hasan",
    phone: "01711-223344",
    address: "Banani C/A, Dhaka",
    category: "Smartphones",
  },
  {
    id: "sup-3",
    name: "Motalib Plaza Imports",
    contactPerson: "Jubayer Ahmed",
    phone: "01819-556677",
    address: "Hatirpool, Dhaka",
    category: "Smartphones",
  },
  {
    id: "sup-4",
    name: "Gadget Wholesale BD",
    contactPerson: "Nayeem Siddiqui",
    phone: "01677-334455",
    address: "Sundarban Square, Dhaka",
    category: "Accessories",
  },
  {
    id: "sup-5",
    name: "Dhaka Mobile Parts Hub",
    contactPerson: "Rashedul Islam",
    phone: "01911-887766",
    address: "Motalib Plaza Level 3, Dhaka",
    category: "Repair Parts",
  },
];

const INITIAL_PURCHASES: PurchaseOrder[] = [
  {
    id: "po-1",
    poNumber: "PO-2026-904",
    date: "2026-12-16",
    supplierId: "sup-1",
    supplierName: "Executive Machines Dist.",
    itemsSummary: "iPhone 16 Pro (256GB) × 4 units",
    totalQty: 4,
    totalCost: 552000,
    paidAmount: 552000,
    status: "Received",
  },
  {
    id: "po-2",
    poNumber: "PO-2026-903",
    date: "2026-12-14",
    supplierId: "sup-2",
    supplierName: "Excel Telecom BD",
    itemsSummary: "Galaxy S25 Ultra × 2, Galaxy A55 × 4",
    totalQty: 6,
    totalCost: 438000,
    paidAmount: 300000,
    status: "Partial Paid",
  },
  {
    id: "po-3",
    poNumber: "PO-2026-902",
    date: "2026-12-17",
    supplierId: "sup-5",
    supplierName: "Dhaka Mobile Parts Hub",
    itemsSummary: "iPhone 14PM OLED × 3, OnePlus Batteries × 6",
    totalQty: 9,
    totalCost: 54600,
    paidAmount: 0,
    status: "Pending",
  },
  {
    id: "po-4",
    poNumber: "PO-2026-901",
    date: "2026-12-11",
    supplierId: "sup-4",
    supplierName: "Gadget Wholesale BD",
    itemsSummary: "Anker 45W Chargers × 20, MagSafe Cases × 15",
    totalQty: 35,
    totalCost: 47250,
    paidAmount: 47250,
    status: "Received",
  },
];

export const PurchasesSuppliersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("purchases");
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchases, setPurchases] =
    useState<PurchaseOrder[]>(INITIAL_PURCHASES);
  const [searchQuery, setSearchQuery] = useState("");

  // New Purchase Order Modal
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);
  const [poSupplierId, setPoSupplierId] = useState(INITIAL_SUPPLIERS[0].id);
  const [poItemsSummary, setPoItemsSummary] = useState("");
  const [poTotalQty, setPoTotalQty] = useState("1");
  const [poTotalCost, setPoTotalCost] = useState("");
  const [poPaidAmount, setPoPaidAmount] = useState("");

  // New Supplier Modal
  const [isSupModalOpen, setIsSupModalOpen] = useState(false);
  const [supName, setSupName] = useState("");
  const [supContact, setSupContact] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supAddress, setSupAddress] = useState("");
  const [supCategory, setSupCategory] =
    useState<SupplierCategory>("Smartphones");

  // KPIs
  const stats = useMemo(() => {
    const totalSpent = purchases.reduce((sum, p) => sum + p.totalCost, 0);
    const totalDue = purchases.reduce(
      (sum, p) => sum + Math.max(0, p.totalCost - p.paidAmount),
      0,
    );
    const pendingDeliveries = purchases.filter(
      (p) => p.status === "Pending",
    ).length;

    return {
      totalSpent,
      totalDue,
      pendingDeliveries,
      supplierCount: suppliers.length,
    };
  }, [purchases, suppliers]);

  // Filtered Lists
  const filteredPurchases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return purchases;
    return purchases.filter(
      (p) =>
        p.poNumber.toLowerCase().includes(q) ||
        p.supplierName.toLowerCase().includes(q) ||
        p.itemsSummary.toLowerCase().includes(q),
    );
  }, [purchases, searchQuery]);

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    );
  }, [suppliers, searchQuery]);

  // Purchase Actions
  const handleMarkReceived = (id: string) => {
    setPurchases((prev) =>
      prev.map((po) =>
        po.id === id
          ? {
              ...po,
              status:
                po.paidAmount >= po.totalCost ? "Received" : "Partial Paid",
            }
          : po,
      ),
    );
  };

  const handlePaySupplierDue = (id: string) => {
    setPurchases((prev) =>
      prev.map((po) =>
        po.id === id
          ? {
              ...po,
              paidAmount: po.totalCost,
              status: po.status === "Pending" ? "Pending" : "Received",
            }
          : po,
      ),
    );
  };

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find((s) => s.id === poSupplierId);
    if (!supplier || !poItemsSummary.trim()) return;

    const cost = Math.max(0, Number(poTotalCost) || 0);
    const paid = Math.min(cost, Math.max(0, Number(poPaidAmount) || 0));

    const newPo: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-${new Date().getFullYear()}-${Math.floor(
        100 + Math.random() * 900,
      )}`,
      date: new Date().toISOString().slice(0, 10),
      supplierId: supplier.id,
      supplierName: supplier.name,
      itemsSummary: poItemsSummary.trim(),
      totalQty: Math.max(1, Number(poTotalQty) || 1),
      totalCost: cost,
      paidAmount: paid,
      status:
        paid === cost ? "Received" : paid > 0 ? "Partial Paid" : "Pending",
    };

    setPurchases((prev) => [newPo, ...prev]);
    setPoItemsSummary("");
    setPoTotalQty("1");
    setPoTotalCost("");
    setPoPaidAmount("");
    setIsPoModalOpen(false);
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supPhone.trim()) return;

    const newSup: Supplier = {
      id: `sup-${Date.now()}`,
      name: supName.trim(),
      contactPerson: supContact.trim() || "Sales Desk",
      phone: supPhone.trim(),
      address: supAddress.trim() || "Dhaka",
      category: supCategory,
    };

    setSuppliers((prev) => [newSup, ...prev]);
    setSupName("");
    setSupContact("");
    setSupPhone("");
    setSupAddress("");
    setIsSupModalOpen(false);
  };

  const handleDeleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Purchases & Suppliers
          </h1>
          <p className="text-sm text-slate-500">
            Manage distributor stock-in bills, supplier dues, and vendor
            contacts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsSupModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Building2 className="h-4 w-4 text-slate-500" />
            Add Supplier
          </button>

          <button
            type="button"
            onClick={() => setIsPoModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Purchase Bill
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Stock Purchased
            </span>
            <Banknote className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.totalSpent)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {purchases.length} purchase orders
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Supplier Payable Due
            </span>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {formatBDT(stats.totalDue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Outstanding vendor balance
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Pending Deliveries
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.pendingDeliveries} Orders
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting stock arrival</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Active Suppliers
            </span>
            <Truck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.supplierCount} Vendors
          </p>
          <p className="mt-1 text-xs text-slate-500">Phones, parts & cases</p>
        </div>
      </div>

      {/* Tab Switcher & Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("purchases")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "purchases"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Purchase Orders ({purchases.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("suppliers")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "suppliers"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            Suppliers Directory ({suppliers.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "purchases"
                ? "Search PO #, supplier, items..."
                : "Search supplier, contact, phone..."
            }
            className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* TAB 1: Purchase Orders Table */}
      {activeTab === "purchases" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">PO # & Date</th>
                  <th className="px-5 py-3.5 font-semibold">Supplier</th>
                  <th className="px-5 py-3.5 font-semibold">Items Purchased</th>
                  <th className="px-5 py-3.5 font-semibold">Cost & Due</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPurchases.map((po) => {
                  const due = Math.max(0, po.totalCost - po.paidAmount);

                  return (
                    <tr key={po.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-bold text-indigo-700">
                          {po.poNumber}
                        </p>
                        <p className="text-xs text-slate-400">{po.date}</p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {po.supplierName}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-slate-800">{po.itemsSummary}</p>
                        <p className="text-xs text-slate-400">
                          {po.totalQty} total units
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(po.totalCost)}
                        </p>
                        {due > 0 ? (
                          <p className="text-xs font-semibold text-red-600">
                            Due: {formatBDT(due)}
                          </p>
                        ) : (
                          <p className="text-xs text-emerald-600">Fully Paid</p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            po.status === "Received"
                              ? "bg-emerald-100 text-emerald-700"
                              : po.status === "Partial Paid"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {po.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {po.status === "Pending" && (
                            <button
                              type="button"
                              onClick={() => handleMarkReceived(po.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <PackageCheck className="h-3.5 w-3.5" />
                              Receive
                            </button>
                          )}
                          {due > 0 && (
                            <button
                              type="button"
                              onClick={() => handlePaySupplierDue(po.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Pay Due
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* TAB 2: Suppliers Directory Grid */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredSuppliers.map((sup) => {
            const vendorOrders = purchases.filter(
              (p) => p.supplierId === sup.id,
            );
            const vendorTotal = vendorOrders.reduce(
              (sum, p) => sum + p.totalCost,
              0,
            );
            const vendorDue = vendorOrders.reduce(
              (sum, p) => sum + Math.max(0, p.totalCost - p.paidAmount),
              0,
            );

            return (
              <div
                key={sup.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {sup.category}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-slate-900">
                        {sup.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Contact: {sup.contactPerson}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSupplier(sup.id)}
                      title="Remove Supplier"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {sup.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {sup.address}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <p className="text-slate-400">Purchased</p>
                    <p className="font-bold text-slate-900">
                      {formatBDT(vendorTotal)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">Payable Due</p>
                    <p
                      className={`font-bold ${
                        vendorDue > 0 ? "text-red-600" : "text-emerald-600"
                      }`}
                    >
                      {formatBDT(vendorDue)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Purchase Order Modal */}
      {isPoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                New Purchase Bill
              </h3>
              <button
                type="button"
                onClick={() => setIsPoModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Supplier
                </label>
                <select
                  value={poSupplierId}
                  onChange={(e) => setPoSupplierId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Items Summary
                </label>
                <input
                  required
                  type="text"
                  value={poItemsSummary}
                  onChange={(e) => setPoItemsSummary(e.target.value)}
                  placeholder="e.g., Pixel 9 (128GB) × 3, Cases × 10"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Total Units
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={poTotalQty}
                    onChange={(e) => setPoTotalQty(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Total Cost (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={poTotalCost}
                    onChange={(e) => setPoTotalCost(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Paid Now (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={poPaidAmount}
                    onChange={(e) => setPoPaidAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPoModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Save Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {isSupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Add New Supplier
              </h3>
              <button
                type="button"
                onClick={() => setIsSupModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSupplier} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Company / Vendor Name *
                </label>
                <input
                  required
                  type="text"
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="e.g., Solaris Bangladesh"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={supContact}
                    onChange={(e) => setSupContact(e.target.value)}
                    placeholder="Manager name"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Category
                  </label>
                  <select
                    value={supCategory}
                    onChange={(e) =>
                      setSupCategory(e.target.value as SupplierCategory)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Smartphones">Smartphones</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Repair Parts">Repair Parts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Address / Market
                </label>
                <input
                  type="text"
                  value={supAddress}
                  onChange={(e) => setSupAddress(e.target.value)}
                  placeholder="e.g., Motalib Plaza, Dhaka"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSupModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
