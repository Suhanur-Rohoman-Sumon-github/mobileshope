import React, { useMemo, useState } from "react";
import {
  Barcode,
  Search,
  Plus,
  Copy,
  Check,
  X,
  CheckCircle2,
  Clock,
  RotateCcw,
  Download,
  Eye,
  Smartphone,
  Truck,
  User,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

type ImeiStatus = "In Stock" | "Reserved" | "Sold" | "Returned";
type StockOrigin = "Official (BTRC)" | "Global / Unofficial" | "Pre-Owned";

interface ImeiUnit {
  id: string;
  imei1: string;
  imei2?: string;
  serialNo?: string;
  brand: string;
  model: string;
  variant: string;
  color: string;
  origin: StockOrigin;
  supplier: string;
  purchaseDate: string;
  buyPrice: number;
  sellPrice: number;
  warranty: string;
  status: ImeiStatus;
  soldDate?: string;
  invoiceNo?: string;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_UNITS: ImeiUnit[] = [
  {
    id: "u-1",
    imei1: "359821094412890",
    imei2: "359821094412899",
    serialNo: "F2LX9102PQ",
    brand: "Apple",
    model: "iPhone 16 Pro",
    variant: "256GB",
    color: "Desert Titanium",
    origin: "Official (BTRC)",
    supplier: "Executive Machines Dist.",
    purchaseDate: "2026-12-10",
    buyPrice: 138000,
    sellPrice: 149500,
    warranty: "12 Months Official",
    status: "In Stock",
  },
  {
    id: "u-2",
    imei1: "359821094412891",
    imei2: "359821094412898",
    serialNo: "F2LX9104AB",
    brand: "Apple",
    model: "iPhone 16 Pro",
    variant: "256GB",
    color: "Desert Titanium",
    origin: "Official (BTRC)",
    supplier: "Executive Machines Dist.",
    purchaseDate: "2026-12-10",
    buyPrice: 138000,
    sellPrice: 149500,
    warranty: "12 Months Official",
    status: "Sold",
    soldDate: "2026-12-15",
    invoiceNo: "INV-2026-4812",
    customerName: "Tanvir Ahmed",
    customerPhone: "01712-445588",
  },
  {
    id: "u-3",
    imei1: "354120987731204",
    imei2: "354120987731205",
    serialNo: "R5CX100921",
    brand: "Samsung",
    model: "Galaxy S25 Ultra",
    variant: "12GB / 512GB",
    color: "Titanium Black",
    origin: "Official (BTRC)",
    supplier: "Excel Telecom BD",
    purchaseDate: "2026-12-12",
    buyPrice: 129000,
    sellPrice: 142000,
    warranty: "12 Months Official",
    status: "In Stock",
  },
  {
    id: "u-4",
    imei1: "867123059918432",
    imei2: "867123059918433",
    brand: "Xiaomi",
    model: "Redmi Note 14 Pro",
    variant: "8GB / 256GB",
    color: "Midnight Black",
    origin: "Official (BTRC)",
    supplier: "Solaris Bangladesh",
    purchaseDate: "2026-12-11",
    buyPrice: 31500,
    sellPrice: 35990,
    warranty: "12 Months Brand",
    status: "Reserved",
    notes: "Booked via Facebook page — pickup at 6 PM",
  },
  {
    id: "u-5",
    imei1: "356991042218771",
    brand: "Google",
    model: "Pixel 9",
    variant: "12GB / 128GB",
    color: "Obsidian",
    origin: "Global / Unofficial",
    supplier: "Motalib Plaza Imports",
    purchaseDate: "2026-12-08",
    buyPrice: 74000,
    sellPrice: 82500,
    warranty: "7 Days Replacement",
    status: "In Stock",
  },
  {
    id: "u-6",
    imei1: "351188092341110",
    serialNo: "DNQX88219K",
    brand: "Apple",
    model: "iPhone 14 Pro",
    variant: "128GB (BH 91%)",
    color: "Deep Purple",
    origin: "Pre-Owned",
    supplier: "Customer Trade-In",
    purchaseDate: "2026-12-05",
    buyPrice: 78000,
    sellPrice: 87000,
    warranty: "15 Days Shop",
    status: "Returned",
    notes: "Sent to supplier for FaceID flex check",
  },
];

const STATUS_BADGE: Record<ImeiStatus, string> = {
  "In Stock": "bg-emerald-100 text-emerald-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-indigo-100 text-indigo-700",
  Returned: "bg-red-100 text-red-700",
};

export const ImeiStockPage: React.FC = () => {
  const [units, setUnits] = useState<ImeiUnit[]>(INITIAL_UNITS);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ImeiStatus>("All");
  const [originFilter, setOriginFilter] = useState<"All" | StockOrigin>("All");

  // Copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Detail Modal
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  // Mark Sold Modal
  const [sellTargetId, setSellTargetId] = useState<string | null>(null);
  const [sellCustomerName, setSellCustomerName] = useState("");
  const [sellCustomerPhone, setSellCustomerPhone] = useState("");
  const [sellInvoiceNo, setSellInvoiceNo] = useState("");

  // Add IMEI Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [formImei1, setFormImei1] = useState("");
  const [formImei2, setFormImei2] = useState("");
  const [formSerial, setFormSerial] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formVariant, setFormVariant] = useState("");
  const [formColor, setFormColor] = useState("");
  const [formOrigin, setFormOrigin] = useState<StockOrigin>("Official (BTRC)");
  const [formSupplier, setFormSupplier] = useState("");
  const [formBuyPrice, setFormBuyPrice] = useState("");
  const [formSellPrice, setFormSellPrice] = useState("");
  const [formWarranty, setFormWarranty] = useState("12 Months Official");

  // Stats
  const stats = useMemo(() => {
    return {
      total: units.length,
      inStock: units.filter((u) => u.status === "In Stock").length,
      sold: units.filter((u) => u.status === "Sold").length,
      reservedOrReturned: units.filter(
        (u) => u.status === "Reserved" || u.status === "Returned",
      ).length,
    };
  }, [units]);

  // Filtered Units
  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return units.filter((u) => {
      if (statusFilter !== "All" && u.status !== statusFilter) return false;
      if (originFilter !== "All" && u.origin !== originFilter) return false;

      if (!q) return true;
      return (
        u.imei1.toLowerCase().includes(q) ||
        (u.imei2?.toLowerCase().includes(q) ?? false) ||
        (u.serialNo?.toLowerCase().includes(q) ?? false) ||
        u.model.toLowerCase().includes(q) ||
        u.brand.toLowerCase().includes(q) ||
        u.supplier.toLowerCase().includes(q) ||
        (u.customerName?.toLowerCase().includes(q) ?? false) ||
        (u.invoiceNo?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [units, searchQuery, statusFilter, originFilter]);

  const selectedUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) ?? null,
    [units, selectedUnitId],
  );

  const handleCopy = (id: string, imei: string) => {
    navigator.clipboard?.writeText(imei);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const updateStatus = (id: string, nextStatus: ImeiStatus) => {
    if (nextStatus === "Sold") {
      setSellTargetId(id);
      setSellCustomerName("");
      setSellCustomerPhone("");
      setSellInvoiceNo(
        `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      );
      return;
    }

    setUnits((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status: nextStatus,
              soldDate: undefined,
              invoiceNo: undefined,
              customerName: undefined,
              customerPhone: undefined,
            }
          : u,
      ),
    );
  };

  const handleConfirmSold = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellTargetId) return;

    const today = new Date().toISOString().slice(0, 10);
    setUnits((prev) =>
      prev.map((u) =>
        u.id === sellTargetId
          ? {
              ...u,
              status: "Sold",
              soldDate: today,
              invoiceNo: sellInvoiceNo.trim() || "INV-MANUAL",
              customerName: sellCustomerName.trim() || "Walk-in Customer",
              customerPhone: sellCustomerPhone.trim() || "N/A",
            }
          : u,
      ),
    );
    setSellTargetId(null);
  };

  const handleRegisterUnit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedImei1 = formImei1.trim();
    if (!cleanedImei1 || !formBrand.trim() || !formModel.trim()) return;

    const exists = units.some(
      (u) => u.imei1 === cleanedImei1 || u.imei2 === cleanedImei1,
    );
    if (exists) {
      setFormError(`IMEI ${cleanedImei1} is already registered in stock.`);
      return;
    }

    const newUnit: ImeiUnit = {
      id: `u-${Date.now()}`,
      imei1: cleanedImei1,
      imei2: formImei2.trim() || undefined,
      serialNo: formSerial.trim() || undefined,
      brand: formBrand.trim(),
      model: formModel.trim(),
      variant: formVariant.trim() || "Standard",
      color: formColor.trim() || "Default",
      origin: formOrigin,
      supplier: formSupplier.trim() || "Direct Purchase",
      purchaseDate: new Date().toISOString().slice(0, 10),
      buyPrice: Math.max(0, Number(formBuyPrice) || 0),
      sellPrice: Math.max(0, Number(formSellPrice) || 0),
      warranty: formWarranty.trim() || "Shop Warranty",
      status: "In Stock",
    };

    setUnits((prev) => [newUnit, ...prev]);
    setFormError("");
    setFormImei1("");
    setFormImei2("");
    setFormSerial("");
    setFormBrand("");
    setFormModel("");
    setFormVariant("");
    setFormColor("");
    setFormSupplier("");
    setFormBuyPrice("");
    setFormSellPrice("");
    setIsAddOpen(false);
  };

  const handleExportCsv = () => {
    const headers = [
      "IMEI 1",
      "IMEI 2",
      "Serial",
      "Brand",
      "Model",
      "Variant",
      "Origin",
      "Supplier",
      "Purchase Date",
      "Buy Price",
      "Sell Price",
      "Status",
      "Invoice No",
      "Customer",
    ];
    const escape = (val?: string | number) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = filteredUnits.map((u) =>
      [
        u.imei1,
        u.imei2,
        u.serialNo,
        u.brand,
        u.model,
        u.variant,
        u.origin,
        u.supplier,
        u.purchaseDate,
        u.buyPrice,
        u.sellPrice,
        u.status,
        u.invoiceNo,
        u.customerName,
      ]
        .map(escape)
        .join(","),
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `imei-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            IMEI & Serial Stock
          </h1>
          <p className="text-sm text-slate-500">
            Verify individual IMEIs, supplier origin, warranty, and sale history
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
            onClick={() => {
              setFormError("");
              setIsAddOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Register IMEI
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Total Tracked Units
            </span>
            <Barcode className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.total} IMEIs
          </p>
          <p className="mt-1 text-xs text-slate-500">Full unit ledger</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Available In Stock
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.inStock} Units
          </p>
          <p className="mt-1 text-xs text-emerald-600">Ready for POS billing</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Sold & Warranted
            </span>
            <ShoppingBag className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.sold} Units
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Linked to customer bills
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Reserved / Returned
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.reservedOrReturned} Units
          </p>
          <p className="mt-1 text-xs text-slate-500">Hold or supplier check</p>
        </div>
      </div>

      {/* Lookup & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Scan or type IMEI, last 4 digits, serial, invoice, or buyer..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={originFilter}
            onChange={(e) =>
              setOriginFilter(e.target.value as "All" | StockOrigin)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Origins</option>
            <option value="Official (BTRC)">Official (BTRC)</option>
            <option value="Global / Unofficial">Global / Unofficial</option>
            <option value="Pre-Owned">Pre-Owned</option>
          </select>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(["All", "In Stock", "Reserved", "Sold", "Returned"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    statusFilter === st
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {st}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* IMEI Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">IMEI / Serial</th>
                <th className="px-5 py-3.5 font-semibold">Device & Origin</th>
                <th className="px-5 py-3.5 font-semibold">Supplier / Buyer</th>
                <th className="px-5 py-3.5 font-semibold">Price</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No IMEI records match your search.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((unit) => (
                  <tr key={unit.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-900">
                          {unit.imei1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(unit.id, unit.imei1)}
                          title="Copy IMEI"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          {copiedId === unit.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      {unit.serialNo && (
                        <p className="mt-1 font-mono text-[11px] text-slate-400">
                          S/N: {unit.serialNo}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {unit.brand} {unit.model}
                      </p>
                      <p className="text-xs text-slate-500">
                        {unit.variant} • {unit.color}
                      </p>
                      <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {unit.origin}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {unit.status === "Sold" ? (
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Buyer: {unit.customerName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {unit.invoiceNo} • {unit.soldDate}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-medium text-slate-700">
                            {unit.supplier}
                          </p>
                          <p className="text-xs text-slate-400">
                            In: {unit.purchaseDate}
                          </p>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {formatBDT(unit.sellPrice)}
                      </p>
                      <p className="text-xs text-slate-400">
                        Buy: {formatBDT(unit.buyPrice)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={unit.status}
                        onChange={(e) =>
                          updateStatus(unit.id, e.target.value as ImeiStatus)
                        }
                        aria-label={`Status for ${unit.imei1}`}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                          STATUS_BADGE[unit.status]
                        }`}
                      >
                        <option value="In Stock">In Stock</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Sold">Sold</option>
                        <option value="Returned">Returned</option>
                      </select>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUnitId(unit.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        History
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unit Detail / History Modal */}
      {selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedUnit.brand} {selectedUnit.model}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedUnit.variant} • {selectedUnit.color}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUnitId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                <p className="font-semibold text-slate-700">Identifiers</p>
                <p className="font-mono text-slate-900">
                  IMEI 1: {selectedUnit.imei1}
                </p>
                {selectedUnit.imei2 && (
                  <p className="font-mono text-slate-700">
                    IMEI 2: {selectedUnit.imei2}
                  </p>
                )}
                {selectedUnit.serialNo && (
                  <p className="font-mono text-slate-700">
                    Serial: {selectedUnit.serialNo}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
                <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <Truck className="h-3.5 w-3.5 text-slate-500" />
                  Purchase & Origin
                </p>
                <p className="text-slate-600">
                  Supplier:{" "}
                  <span className="font-medium text-slate-900">
                    {selectedUnit.supplier}
                  </span>
                </p>
                <p className="text-slate-600">
                  Origin:{" "}
                  <span className="font-medium text-slate-900">
                    {selectedUnit.origin}
                  </span>{" "}
                  • {selectedUnit.purchaseDate}
                </p>
                <p className="flex items-center gap-1 text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Warranty:{" "}
                  <span className="font-medium text-slate-900">
                    {selectedUnit.warranty}
                  </span>
                </p>
              </div>

              {selectedUnit.status === "Sold" && (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 space-y-1.5">
                  <p className="flex items-center gap-1.5 font-semibold text-indigo-900">
                    <User className="h-3.5 w-3.5" />
                    Buyer & Warranty Record
                  </p>
                  <p className="text-slate-700">
                    Customer:{" "}
                    <span className="font-semibold">
                      {selectedUnit.customerName}
                    </span>{" "}
                    ({selectedUnit.customerPhone})
                  </p>
                  <p className="text-slate-700">
                    Invoice:{" "}
                    <span className="font-mono font-semibold">
                      {selectedUnit.invoiceNo}
                    </span>{" "}
                    • {selectedUnit.soldDate}
                  </p>
                </div>
              )}

              {selectedUnit.notes && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
                  <span className="font-semibold">Note:</span>{" "}
                  {selectedUnit.notes}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {selectedUnit.status !== "In Stock" && (
                <button
                  type="button"
                  onClick={() => {
                    updateStatus(selectedUnit.id, "In Stock");
                    setSelectedUnitId(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Return to Stock
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedUnitId(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mark as Sold Modal */}
      {sellTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Record Sale for IMEI
              </h3>
              <button
                type="button"
                onClick={() => setSellTargetId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmSold} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Invoice No
                </label>
                <input
                  required
                  type="text"
                  value={sellInvoiceNo}
                  onChange={(e) => setSellInvoiceNo(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Customer Name
                </label>
                <input
                  required
                  type="text"
                  value={sellCustomerName}
                  onChange={(e) => setSellCustomerName(e.target.value)}
                  placeholder="Buyer full name"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Phone Number
                </label>
                <input
                  required
                  type="tel"
                  value={sellCustomerPhone}
                  onChange={(e) => setSellCustomerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSellTargetId(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Confirm Sold
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register New IMEI Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Register New IMEI Unit
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleRegisterUnit} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    IMEI 1 *
                  </label>
                  <input
                    required
                    type="text"
                    value={formImei1}
                    onChange={(e) => setFormImei1(e.target.value)}
                    placeholder="15-digit IMEI"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    IMEI 2 (Optional)
                  </label>
                  <input
                    type="text"
                    value={formImei2}
                    onChange={(e) => setFormImei2(e.target.value)}
                    placeholder="Dual-SIM IMEI"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Serial No
                  </label>
                  <input
                    type="text"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                    placeholder="Optional S/N"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brand *
                  </label>
                  <input
                    required
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Apple, Samsung..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Model *
                  </label>
                  <input
                    required
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="iPhone 16 Pro..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Variant
                  </label>
                  <input
                    type="text"
                    value={formVariant}
                    onChange={(e) => setFormVariant(e.target.value)}
                    placeholder="8GB / 256GB"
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
                    placeholder="Titanium Black"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Origin
                  </label>
                  <select
                    value={formOrigin}
                    onChange={(e) =>
                      setFormOrigin(e.target.value as StockOrigin)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Official (BTRC)">Official (BTRC)</option>
                    <option value="Global / Unofficial">
                      Global / Unofficial
                    </option>
                    <option value="Pre-Owned">Pre-Owned</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Supplier
                  </label>
                  <input
                    type="text"
                    value={formSupplier}
                    onChange={(e) => setFormSupplier(e.target.value)}
                    placeholder="Distributor or Trade-In"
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
                    Warranty
                  </label>
                  <input
                    type="text"
                    value={formWarranty}
                    onChange={(e) => setFormWarranty(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Save IMEI Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
