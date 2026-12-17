import React, { useMemo, useState } from "react";
import {
  Receipt,
  Search,
  Banknote,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Printer,
  Eye,
  Download,
  X,
  RotateCcw,
  Plus,
} from "lucide-react";
import type { NavId } from "./Sidebar";

type PaymentMethod = "Cash" | "bKash" | "Nagad" | "Card";
type InvoiceStatus = "Paid" | "Due" | "Refunded";

interface InvoiceItem {
  name: string;
  imeiOrSku: string;
  qty: number;
  unitPrice: number;
  warranty: string;
}

interface SalesInvoice {
  id: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  profit: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
}

interface SalesInvoicesPageProps {
  onNavigate?: (page: NavId) => void;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_INVOICES: SalesInvoice[] = [
  {
    id: "inv-1",
    invoiceNo: "INV-2026-4815",
    date: "2026-12-17 01:20 PM",
    customerName: "Tanvir Ahmed",
    customerPhone: "01712-445588",
    items: [
      {
        name: "iPhone 16 Pro (256GB)",
        imeiOrSku: "359821094412891",
        qty: 1,
        unitPrice: 149500,
        warranty: "12 Months Official",
      },
      {
        name: "MagSafe Silicone Case",
        imeiOrSku: "SKU-APL-CASE16",
        qty: 1,
        unitPrice: 1600,
        warranty: "No Warranty",
      },
    ],
    subtotal: 151100,
    discount: 1100,
    total: 150000,
    paid: 150000,
    profit: 11050,
    paymentMethod: "Card",
    status: "Paid",
  },
  {
    id: "inv-2",
    invoiceNo: "INV-2026-4814",
    date: "2026-12-17 11:45 AM",
    customerName: "Farhana Yasmin",
    customerPhone: "01819-332211",
    items: [
      {
        name: "Redmi Note 14 Pro (8/256GB)",
        imeiOrSku: "867123059918432",
        qty: 1,
        unitPrice: 35990,
        warranty: "12 Months Brand",
      },
    ],
    subtotal: 35990,
    discount: 490,
    total: 35500,
    paid: 25500,
    profit: 4000,
    paymentMethod: "bKash",
    status: "Due",
  },
  {
    id: "inv-3",
    invoiceNo: "INV-2026-4813",
    date: "2026-12-16 07:10 PM",
    customerName: "Sajidul Islam",
    customerPhone: "01911-667788",
    items: [
      {
        name: "Anker 45W GaN Fast Charger",
        imeiOrSku: "SKU-ANK-45W",
        qty: 2,
        unitPrice: 2350,
        warranty: "6 Months Official",
      },
      {
        name: "Baseus 20000mAh Power Bank",
        imeiOrSku: "SKU-BAS-PB20",
        qty: 1,
        unitPrice: 3200,
        warranty: "6 Months Warranty",
      },
    ],
    subtotal: 7900,
    discount: 200,
    total: 7700,
    paid: 7700,
    profit: 1950,
    paymentMethod: "Nagad",
    status: "Paid",
  },
  {
    id: "inv-4",
    invoiceNo: "INV-2026-4812",
    date: "2026-12-16 04:30 PM",
    customerName: "Mehedi Hasan",
    customerPhone: "01677-990011",
    items: [
      {
        name: "Galaxy S25 Ultra (512GB)",
        imeiOrSku: "354120987731206",
        qty: 1,
        unitPrice: 142000,
        warranty: "12 Months Official",
      },
    ],
    subtotal: 142000,
    discount: 0,
    total: 142000,
    paid: 120000,
    profit: 13000,
    paymentMethod: "Cash",
    status: "Due",
  },
  {
    id: "inv-5",
    invoiceNo: "INV-2026-4811",
    date: "2026-12-15 03:15 PM",
    customerName: "Walk-in Customer",
    customerPhone: "N/A",
    items: [
      {
        name: "9D Tempered Glass Protector",
        imeiOrSku: "SKU-GLS-9D",
        qty: 2,
        unitPrice: 350,
        warranty: "No Warranty",
      },
    ],
    subtotal: 700,
    discount: 0,
    total: 700,
    paid: 0,
    profit: 0,
    paymentMethod: "Cash",
    status: "Refunded",
  },
];

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  Paid: "bg-emerald-100 text-emerald-700",
  Due: "bg-amber-100 text-amber-700",
  Refunded: "bg-red-100 text-red-700",
};

export const SalesInvoicesPage: React.FC<SalesInvoicesPageProps> = ({
  onNavigate,
}) => {
  const [invoices, setInvoices] = useState<SalesInvoice[]>(INITIAL_INVOICES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>(
    "All",
  );
  const [methodFilter, setMethodFilter] = useState<"All" | PaymentMethod>(
    "All",
  );
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );

  const stats = useMemo(() => {
    const active = invoices.filter((i) => i.status !== "Refunded");
    const totalRevenue = active.reduce((sum, i) => sum + i.total, 0);
    const totalProfit = active.reduce((sum, i) => sum + i.profit, 0);
    const totalDue = active.reduce(
      (sum, i) => sum + Math.max(0, i.total - i.paid),
      0,
    );
    const dueCount = active.filter((i) => i.status === "Due").length;

    return {
      count: invoices.length,
      totalRevenue,
      totalProfit,
      totalDue,
      dueCount,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "All" && inv.status !== statusFilter) return false;
      if (methodFilter !== "All" && inv.paymentMethod !== methodFilter)
        return false;

      if (!q) return true;
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerPhone.toLowerCase().includes(q) ||
        inv.items.some(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.imeiOrSku.toLowerCase().includes(q),
        )
      );
    });
  }, [invoices, searchQuery, statusFilter, methodFilter]);

  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedInvoiceId) ?? null,
    [invoices, selectedInvoiceId],
  );

  const handleCollectDue = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, paid: inv.total, status: "Paid" } : inv,
      ),
    );
  };

  const handleRefund = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? { ...inv, paid: 0, profit: 0, status: "Refunded" }
          : inv,
      ),
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Invoice No",
      "Date",
      "Customer",
      "Phone",
      "Total",
      "Paid",
      "Due",
      "Method",
      "Status",
    ];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

    const rows = filteredInvoices.map((i) =>
      [
        i.invoiceNo,
        i.date,
        i.customerName,
        i.customerPhone,
        i.total,
        i.paid,
        Math.max(0, i.total - i.paid),
        i.paymentMethod,
        i.status,
      ]
        .map(escape)
        .join(","),
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sales & Invoices
          </h1>
          <p className="text-sm text-slate-500">
            Review past bills, collect customer dues, and reprint IMEI invoices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("pos")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Sale (POS)
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Billed Sales
            </span>
            <Banknote className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.count} total invoices
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Net Profit Earned
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {formatBDT(stats.totalProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Excludes refunded bills</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Customer Due Balance
            </span>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {formatBDT(stats.totalDue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {stats.dueCount} partial bill(s)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Paid Invoices
            </span>
            <Receipt className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {invoices.filter((i) => i.status === "Paid").length} Bills
          </p>
          <p className="mt-1 text-xs text-slate-500">100% settled</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between print:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice #, customer, phone, model, or IMEI..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={methodFilter}
            onChange={(e) =>
              setMethodFilter(e.target.value as "All" | PaymentMethod)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Payments</option>
            <option value="Cash">Cash</option>
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Card">Card</option>
          </select>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(["All", "Paid", "Due", "Refunded"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm print:hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Invoice & Date</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Items Sold</th>
                <th className="px-5 py-3.5 font-semibold">Total / Due</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No invoices match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const due = Math.max(0, inv.total - inv.paid);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-bold text-indigo-700">
                          {inv.invoiceNo}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {inv.date}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {inv.customerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {inv.customerPhone}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {inv.items[0]?.name}
                          {inv.items.length > 1 &&
                            ` +${inv.items.length - 1} more`}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {inv.items[0]?.imeiOrSku}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(inv.total)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {inv.paymentMethod}
                          {due > 0 && (
                            <span className="ml-1.5 font-semibold text-amber-600">
                              • Due {formatBDT(due)}
                            </span>
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE[inv.status]
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {inv.status === "Due" && (
                            <button
                              type="button"
                              onClick={() => handleCollectDue(inv.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Collect Due
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceId(inv.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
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

      {/* View / Print Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  STATUS_BADGE[selectedInvoice.status]
                }`}
              >
                Invoice {selectedInvoice.status}
              </span>
              <button
                type="button"
                onClick={() => setSelectedInvoiceId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-800">
              <div className="text-center">
                <h2 className="text-xl font-bold text-slate-900">
                  SmartZone Mobile
                </h2>
                <p className="text-xs text-slate-500">
                  Level 4, Bashundhara City • +880 1700-000000
                </p>
              </div>

              <div className="flex justify-between border-y border-dashed border-slate-300 py-2.5 text-xs">
                <div>
                  <p>
                    <span className="font-semibold">Invoice:</span>{" "}
                    {selectedInvoice.invoiceNo}
                  </p>
                  <p>
                    <span className="font-semibold">Date:</span>{" "}
                    {selectedInvoice.date}
                  </p>
                </div>
                <div className="text-right">
                  <p>
                    <span className="font-semibold">Customer:</span>{" "}
                    {selectedInvoice.customerName}
                  </p>
                  <p>
                    <span className="font-semibold">Phone:</span>{" "}
                    {selectedInvoice.customerPhone}
                  </p>
                </div>
              </div>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5">Item & IMEI</th>
                    <th className="py-1.5 text-center">Qty</th>
                    <th className="py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2">
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {item.imeiOrSku} • {item.warranty}
                        </p>
                      </td>
                      <td className="py-2 text-center">{item.qty}</td>
                      <td className="py-2 text-right font-semibold">
                        {formatBDT(item.unitPrice * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1 border-t border-dashed border-slate-300 pt-3 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatBDT(selectedInvoice.subtotal)}</span>
                </div>
                {selectedInvoice.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatBDT(selectedInvoice.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                  <span>Total ({selectedInvoice.paymentMethod})</span>
                  <span>{formatBDT(selectedInvoice.total)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Paid</span>
                  <span>{formatBDT(selectedInvoice.paid)}</span>
                </div>
                {selectedInvoice.total - selectedInvoice.paid > 0 &&
                  selectedInvoice.status !== "Refunded" && (
                    <div className="flex justify-between font-semibold text-amber-600">
                      <span>Balance Due</span>
                      <span>
                        {formatBDT(
                          selectedInvoice.total - selectedInvoice.paid,
                        )}
                      </span>
                    </div>
                  )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2 print:hidden">
              {selectedInvoice.status !== "Refunded" && (
                <button
                  type="button"
                  onClick={() => handleRefund(selectedInvoice.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Refund Bill
                </button>
              )}
              {selectedInvoice.status === "Due" && (
                <button
                  type="button"
                  onClick={() => handleCollectDue(selectedInvoice.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Fully Paid
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
