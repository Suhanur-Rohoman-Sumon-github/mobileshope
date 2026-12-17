import React, { useMemo, useState } from "react";
import {
  Users,
  ShieldCheck,
  AlertCircle,
  Banknote,
  Search,
  Plus,
  Phone,
  Smartphone,
  Eye,
  X,
  CheckCircle2,
  Barcode,
  Clock,
} from "lucide-react";

type WarrantyStatus = "Active" | "Expiring Soon" | "Expired" | "Claimed";

interface CustomerPurchase {
  id: string;
  deviceOrItem: string;
  imeiOrSku: string;
  invoiceNo: string;
  purchaseDate: string;
  warrantyPeriod: string;
  expiryDate: string;
  warrantyStatus: WarrantyStatus;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalSpent: number;
  dueBalance: number;
  purchases: CustomerPurchase[];
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Tanvir Ahmed",
    phone: "01712-445588",
    address: "Dhanmondi 27, Dhaka",
    totalSpent: 150000,
    dueBalance: 0,
    purchases: [
      {
        id: "p-1",
        deviceOrItem: "iPhone 16 Pro (256GB)",
        imeiOrSku: "359821094412891",
        invoiceNo: "INV-2026-4815",
        purchaseDate: "2026-12-17",
        warrantyPeriod: "12 Months Official",
        expiryDate: "2027-12-17",
        warrantyStatus: "Active",
      },
    ],
  },
  {
    id: "cust-2",
    name: "Farhana Yasmin",
    phone: "01819-332211",
    address: "Uttara Sector 7, Dhaka",
    totalSpent: 35500,
    dueBalance: 10000,
    purchases: [
      {
        id: "p-2",
        deviceOrItem: "Redmi Note 14 Pro (8/256GB)",
        imeiOrSku: "867123059918432",
        invoiceNo: "INV-2026-4814",
        purchaseDate: "2026-12-17",
        warrantyPeriod: "12 Months Brand",
        expiryDate: "2027-12-17",
        warrantyStatus: "Active",
      },
    ],
  },
  {
    id: "cust-3",
    name: "Mehedi Hasan",
    phone: "01677-990011",
    address: "Mirpur 10, Dhaka",
    totalSpent: 142000,
    dueBalance: 22000,
    purchases: [
      {
        id: "p-3",
        deviceOrItem: "Galaxy S25 Ultra (512GB)",
        imeiOrSku: "354120987731206",
        invoiceNo: "INV-2026-4812",
        purchaseDate: "2026-12-16",
        warrantyPeriod: "12 Months Official",
        expiryDate: "2027-12-16",
        warrantyStatus: "Active",
      },
    ],
  },
  {
    id: "cust-4",
    name: "Rakibul Islam",
    phone: "01911-554433",
    address: "Banani, Dhaka",
    totalSpent: 87000,
    dueBalance: 0,
    purchases: [
      {
        id: "p-4",
        deviceOrItem: "iPhone 14 Pro (Pre-Owned 128GB)",
        imeiOrSku: "351188092341115",
        invoiceNo: "INV-2026-4720",
        purchaseDate: "2026-12-08",
        warrantyPeriod: "15 Days Shop",
        expiryDate: "2026-12-23",
        warrantyStatus: "Expiring Soon",
      },
    ],
  },
  {
    id: "cust-5",
    name: "Sadia Afrin",
    phone: "01755-123987",
    address: "Bashundhara R/A, Dhaka",
    totalSpent: 82500,
    dueBalance: 0,
    purchases: [
      {
        id: "p-5",
        deviceOrItem: "Google Pixel 9 (128GB)",
        imeiOrSku: "356991042218779",
        invoiceNo: "INV-2026-4601",
        purchaseDate: "2026-11-10",
        warrantyPeriod: "7 Days Replacement",
        expiryDate: "2026-11-17",
        warrantyStatus: "Expired",
      },
    ],
  },
];

const WARRANTY_BADGE: Record<WarrantyStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700",
  "Expiring Soon": "bg-amber-100 text-amber-700",
  Expired: "bg-slate-200 text-slate-600",
  Claimed: "bg-purple-100 text-purple-700",
};

export const CustomersWarrantyPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<
    "All" | "Active" | "Expiring Soon" | "Has Due"
  >("All");

  // Detail Modal
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );

  // Add Customer Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formDevice, setFormDevice] = useState("");
  const [formImei, setFormImei] = useState("");
  const [formWarranty, setFormWarranty] = useState("12 Months Official");
  const [formTotal, setFormTotal] = useState("");

  // Stats
  const stats = useMemo(() => {
    const allPurchases = customers.flatMap((c) => c.purchases);
    const activeWarranties = allPurchases.filter(
      (p) => p.warrantyStatus === "Active",
    ).length;
    const expiringSoon = allPurchases.filter(
      (p) => p.warrantyStatus === "Expiring Soon",
    ).length;
    const totalDue = customers.reduce((sum, c) => sum + c.dueBalance, 0);

    return {
      totalCustomers: customers.length,
      activeWarranties,
      expiringSoon,
      totalDue,
    };
  }, [customers]);

  // Filtered List
  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (
        filterMode === "Active" &&
        !c.purchases.some((p) => p.warrantyStatus === "Active")
      ) {
        return false;
      }
      if (
        filterMode === "Expiring Soon" &&
        !c.purchases.some((p) => p.warrantyStatus === "Expiring Soon")
      ) {
        return false;
      }
      if (filterMode === "Has Due" && c.dueBalance <= 0) {
        return false;
      }

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.purchases.some(
          (p) =>
            p.deviceOrItem.toLowerCase().includes(q) ||
            p.imeiOrSku.toLowerCase().includes(q) ||
            p.invoiceNo.toLowerCase().includes(q),
        )
      );
    });
  }, [customers, searchQuery, filterMode]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  const handleClearDue = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, dueBalance: 0 } : c)),
    );
  };

  const handleClaimWarranty = (customerId: string, purchaseId: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          purchases: c.purchases.map((p) =>
            p.id === purchaseId ? { ...p, warrantyStatus: "Claimed" } : p,
          ),
        };
      }),
    );
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) return;

    const today = new Date();
    const nextYear = new Date(today);
    nextYear.setFullYear(today.getFullYear() + 1);

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: formName.trim(),
      phone: formPhone.trim(),
      address: formAddress.trim() || "Dhaka",
      totalSpent: Math.max(0, Number(formTotal) || 0),
      dueBalance: 0,
      purchases: formDevice.trim()
        ? [
            {
              id: `p-${Date.now()}`,
              deviceOrItem: formDevice.trim(),
              imeiOrSku: formImei.trim() || "N/A",
              invoiceNo: `INV-${today.getFullYear()}-${Math.floor(
                1000 + Math.random() * 9000,
              )}`,
              purchaseDate: today.toISOString().slice(0, 10),
              warrantyPeriod: formWarranty.trim() || "Shop Warranty",
              expiryDate: nextYear.toISOString().slice(0, 10),
              warrantyStatus: "Active",
            },
          ]
        : [],
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    setFormName("");
    setFormPhone("");
    setFormAddress("");
    setFormDevice("");
    setFormImei("");
    setFormTotal("");
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Customers & Warranty
          </h1>
          <p className="text-sm text-slate-500">
            Manage buyer profiles, receivable dues, and IMEI warranty coverage
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Registered Buyers
            </span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalCustomers} Customers
          </p>
          <p className="mt-1 text-xs text-slate-500">Verified phone records</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Active Warranties
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {stats.activeWarranties} Devices
          </p>
          <p className="mt-1 text-xs text-slate-500">Currently covered</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Expiring Soon
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {stats.expiringSoon} Devices
          </p>
          <p className="mt-1 text-xs text-slate-500">Within next 15 days</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Customer Due Balance
            </span>
            <Banknote className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {formatBDT(stats.totalDue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pending collections</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, device, or IMEI to verify warranty..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {(["All", "Active", "Expiring Soon", "Has Due"] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterMode(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  filterMode === tab
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">
                  Latest Device & IMEI
                </th>
                <th className="px-5 py-3.5 font-semibold">Warranty Status</th>
                <th className="px-5 py-3.5 font-semibold">Spent / Due</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No customer or warranty records found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const latest = customer.purchases[0];

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {customer.name}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {customer.phone} • {customer.address}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {latest ? (
                          <div>
                            <p className="font-medium text-slate-800">
                              {latest.deviceOrItem}
                            </p>
                            <p className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
                              <Barcode className="h-3 w-3" />
                              {latest.imeiOrSku}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No purchases logged
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {latest ? (
                          <div>
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                WARRANTY_BADGE[latest.warrantyStatus]
                              }`}
                            >
                              {latest.warrantyStatus}
                            </span>
                            <p className="mt-1 text-[11px] text-slate-400">
                              Exp: {latest.expiryDate}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(customer.totalSpent)}
                        </p>
                        {customer.dueBalance > 0 ? (
                          <p className="flex items-center gap-1 text-xs font-semibold text-red-600">
                            <AlertCircle className="h-3 w-3" />
                            Due: {formatBDT(customer.dueBalance)}
                          </p>
                        ) : (
                          <p className="text-xs text-emerald-600">No Due</p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {customer.dueBalance > 0 && (
                            <button
                              type="button"
                              onClick={() => handleClearDue(customer.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Settle Due
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerId(customer.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Warranty Card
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

      {/* Customer & Warranty Card Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.phone} • {selectedCustomer.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <p className="text-slate-500">Lifetime Spent</p>
                <p className="text-base font-bold text-slate-900">
                  {formatBDT(selectedCustomer.totalSpent)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Current Due</p>
                <p
                  className={`text-base font-bold ${
                    selectedCustomer.dueBalance > 0
                      ? "text-red-600"
                      : "text-emerald-600"
                  }`}
                >
                  {formatBDT(selectedCustomer.dueBalance)}
                </p>
              </div>
            </div>

            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Purchased Devices & Warranty Coverage
            </h4>

            <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
              {selectedCustomer.purchases.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
                  No warranted purchases on record.
                </p>
              ) : (
                selectedCustomer.purchases.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-3.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-indigo-600" />
                        <span className="font-bold text-slate-900">
                          {p.deviceOrItem}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          WARRANTY_BADGE[p.warrantyStatus]
                        }`}
                      >
                        {p.warrantyStatus}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1 text-slate-600">
                      <p className="font-mono">
                        IMEI/SKU: {p.imeiOrSku} • Invoice: {p.invoiceNo}
                      </p>
                      <p>
                        Coverage:{" "}
                        <span className="font-medium">{p.warrantyPeriod}</span>{" "}
                        (Bought {p.purchaseDate} → Expires {p.expiryDate})
                      </p>
                    </div>

                    {(p.warrantyStatus === "Active" ||
                      p.warrantyStatus === "Expiring Soon") && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleClaimWarranty(selectedCustomer.id, p.id)
                          }
                          className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                        >
                          Log Warranty Claim
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Add Customer & Warranty
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Customer Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Phone *
                  </label>
                  <input
                    required
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Address
                </label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Area, Dhaka"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-2">
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  Initial Device / Warranty (Optional)
                </p>
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={formDevice}
                    onChange={(e) => setFormDevice(e.target.value)}
                    placeholder="Device Model (e.g., iPhone 16 Pro)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={formImei}
                      onChange={(e) => setFormImei(e.target.value)}
                      placeholder="15-digit IMEI"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      min="0"
                      value={formTotal}
                      onChange={(e) => setFormTotal(e.target.value)}
                      placeholder="Total Paid (৳)"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={formWarranty}
                    onChange={(e) => setFormWarranty(e.target.value)}
                    placeholder="Warranty (e.g., 12 Months Official)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
