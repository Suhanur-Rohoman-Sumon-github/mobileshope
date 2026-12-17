import React, { useMemo, useState } from "react";
import {
  Search,
  Barcode,
  Smartphone,
  Headphones,
  Plus,
  Minus,
  Trash2,
  User,
  Phone,
  Banknote,
  CreditCard,
  Wallet,
  Printer,
  CheckCircle2,
  Receipt,
  X,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

type CategoryTab = "all" | "phone" | "accessory";
type DiscountType = "flat" | "percent";
type PaymentMethod = "Cash" | "bKash" | "Nagad" | "Card";

interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  category: "phone" | "accessory";
  imeiOrSku: string;
  price: number;
  stock: number;
  warranty: string;
}

interface CartItem extends CatalogItem {
  qty: number;
  soldImei: string;
}

interface InvoiceData {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  changeDue: number;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(Math.round(amount))}`;

const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: "1",
    name: "iPhone 16 Pro (256GB)",
    brand: "Apple",
    category: "phone",
    imeiOrSku: "359821094412890",
    price: 149500,
    stock: 6,
    warranty: "12 Months Official",
  },
  {
    id: "2",
    name: "Galaxy S25 Ultra (512GB)",
    brand: "Samsung",
    category: "phone",
    imeiOrSku: "354120987731204",
    price: 142000,
    stock: 4,
    warranty: "12 Months Official",
  },
  {
    id: "3",
    name: "Redmi Note 14 Pro (8/256GB)",
    brand: "Xiaomi",
    category: "phone",
    imeiOrSku: "867123059918432",
    price: 35990,
    stock: 14,
    warranty: "12 Months Brand",
  },
  {
    id: "4",
    name: "Pixel 9 (128GB)",
    brand: "Google",
    category: "phone",
    imeiOrSku: "356991042218771",
    price: 82500,
    stock: 3,
    warranty: "7 Days Replacement",
  },
  {
    id: "5",
    name: "Anker 45W GaN Fast Charger",
    brand: "Anker",
    category: "accessory",
    imeiOrSku: "SKU-ANK-45W",
    price: 2350,
    stock: 24,
    warranty: "6 Months Warranty",
  },
  {
    id: "6",
    name: "MagSafe Silicone Case (iPhone 16)",
    brand: "Apple",
    category: "accessory",
    imeiOrSku: "SKU-APL-CASE16",
    price: 1600,
    stock: 10,
    warranty: "No Warranty",
  },
  {
    id: "7",
    name: "Baseus 20000mAh Power Bank",
    brand: "Baseus",
    category: "accessory",
    imeiOrSku: "SKU-BAS-PB20",
    price: 3200,
    stock: 12,
    warranty: "6 Months Warranty",
  },
  {
    id: "8",
    name: "9D Tempered Glass Protector",
    brand: "Generic",
    category: "accessory",
    imeiOrSku: "SKU-GLS-9D",
    price: 350,
    stock: 45,
    warranty: "No Warranty",
  },
];

export const POSBilling: React.FC = () => {
  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryTab, setCategoryTab] = useState<CategoryTab>("all");

  // Customer & Billing State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("flat");
  const [discountValue, setDiscountValue] = useState("");
  const [vatPercent, setVatPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [amountPaidInput, setAmountPaidInput] = useState("");

  // Completed Invoice Modal State
  const [completedInvoice, setCompletedInvoice] = useState<InvoiceData | null>(
    null,
  );

  // Filtered Catalog
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (categoryTab !== "all" && item.category !== categoryTab) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.imeiOrSku.toLowerCase().includes(q)
      );
    });
  }, [catalog, searchQuery, categoryTab]);

  // Add Product to Cart
  const addToCart = (item: CatalogItem) => {
    if (item.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        if (existing.qty >= item.stock) return prev;
        return prev.map((c) =>
          c.id === item.id ? { ...c, qty: c.qty + 1 } : c,
        );
      }
      return [...prev, { ...item, qty: 1, soldImei: item.imeiOrSku }];
    });
  };

  // Barcode / IMEI Enter-to-Add
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    const exactMatch = catalog.find(
      (item) => item.imeiOrSku.toLowerCase() === q,
    );
    if (exactMatch && exactMatch.stock > 0) {
      addToCart(exactMatch);
      setSearchQuery("");
    }
  };

  const updateCartQty = (id: string, delta: number) => {
    const stockItem = catalog.find((c) => c.id === id);
    const maxStock = stockItem?.stock ?? 0;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = Math.min(maxStock, item.qty + delta);
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0),
    );
  };

  const updateCartImei = (id: string, soldImei: string) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, soldImei } : item)),
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountValue("");
    setAmountPaidInput("");
    setCustomerName("");
    setCustomerPhone("");
  };

  // Totals Calculation
  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const rawDiscount = Math.max(0, Number(discountValue) || 0);
    const discountAmount =
      discountType === "percent"
        ? Math.min(subtotal, (subtotal * Math.min(100, rawDiscount)) / 100)
        : Math.min(subtotal, rawDiscount);

    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const vatAmount = (afterDiscount * vatPercent) / 100;
    const grandTotal = Math.round(afterDiscount + vatAmount);

    const paid =
      amountPaidInput === ""
        ? grandTotal
        : Math.max(0, Number(amountPaidInput) || 0);
    const changeDue = paid - grandTotal;

    return {
      subtotal,
      discountAmount,
      vatAmount,
      grandTotal,
      paid,
      changeDue,
    };
  }, [cart, discountType, discountValue, vatPercent, amountPaidInput]);

  // Complete Sale & Deduct Stock
  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Deduct sold quantities from catalog stock
    setCatalog((prev) =>
      prev.map((catItem) => {
        const cartItem = cart.find((c) => c.id === catItem.id);
        if (!cartItem) return catItem;
        return { ...catItem, stock: Math.max(0, catItem.stock - cartItem.qty) };
      }),
    );

    const invoice: InvoiceData = {
      invoiceNo: `INV-${new Date().getFullYear()}-${String(
        Math.floor(1000 + Math.random() * 9000),
      )}`,
      date: new Date().toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      customerName: customerName.trim() || "Walk-in Customer",
      customerPhone: customerPhone.trim() || "N/A",
      items: cart,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      vatAmount: totals.vatAmount,
      grandTotal: totals.grandTotal,
      paymentMethod,
      amountPaid: totals.paid,
      changeDue: totals.changeDue,
    };

    setCompletedInvoice(invoice);
    clearCart();
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">POS & Billing</h1>
          <p className="text-sm text-slate-500">
            Scan IMEI/SKU or click items to create a customer invoice
          </p>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Bill
          </button>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 print:hidden">
        {/* LEFT: Product Catalog & Scanner (7 cols) */}
        <div className="space-y-4 xl:col-span-7">
          {/* Search + Category Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Scan IMEI / SKU (press Enter) or search model..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "phone", label: "Phones" },
                  { id: "accessory", label: "Accessories" },
                ] as { id: CategoryTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    categoryTab === tab.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredCatalog.length === 0 ? (
              <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No products match "{searchQuery}".
              </div>
            ) : (
              filteredCatalog.map((item) => {
                const inCartQty = cart.find((c) => c.id === item.id)?.qty ?? 0;
                const remaining = item.stock - inCartQty;
                const isDisabled = remaining <= 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => addToCart(item)}
                    className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                      isDisabled
                        ? "cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-60"
                        : "border-slate-200 bg-white shadow-sm hover:border-indigo-400 hover:ring-2 hover:ring-indigo-100"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`rounded-lg p-2 ${
                            item.category === "phone"
                              ? "bg-indigo-50 text-indigo-600"
                              : "bg-sky-50 text-sky-600"
                          }`}
                        >
                          {item.category === "phone" ? (
                            <Smartphone className="h-4 w-4" />
                          ) : (
                            <Headphones className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">{item.brand}</p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          remaining === 0
                            ? "bg-red-100 text-red-700"
                            : remaining <= 3
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {remaining} left
                      </span>
                    </div>

                    <div className="mt-4 flex w-full items-center justify-between border-t border-slate-100 pt-3">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                        <Barcode className="h-3.5 w-3.5 text-slate-400" />
                        {item.imeiOrSku}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {formatBDT(item.price)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT: Active Bill & Checkout (5 cols) */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-5">
          {/* Customer Info */}
          <div className="border-b border-slate-200 p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Customer Details
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name (Walk-in)"
                  className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto p-4 max-h-80">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Receipt className="mb-2 h-9 w-9 text-slate-300" />
                <p className="text-sm font-medium text-slate-600">
                  Cart is empty
                </p>
                <p className="text-xs text-slate-400">
                  Select a phone or accessory on the left to start billing
                </p>
              </div>
            ) : (
              cart.map((item) => {
                const maxStock =
                  catalog.find((c) => c.id === item.id)?.stock ?? item.qty;

                return (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          {item.warranty} • {formatBDT(item.price)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Editable IMEI for phones + Qty Control */}
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      {item.category === "phone" ? (
                        <input
                          type="text"
                          value={item.soldImei}
                          onChange={(e) =>
                            updateCartImei(item.id, e.target.value)
                          }
                          placeholder="Enter sold IMEI"
                          className="w-44 rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                        />
                      ) : (
                        <span className="font-mono text-xs text-slate-400">
                          {item.imeiOrSku}
                        </span>
                      )}

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, -1)}
                            className="rounded p-0.5 text-slate-600 hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-slate-900">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={item.qty >= maxStock}
                            onClick={() => updateCartQty(item.id, 1)}
                            className="rounded p-0.5 text-slate-600 hover:bg-white disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="min-w-20 text-right text-sm font-bold text-slate-900">
                          {formatBDT(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Discount, VAT & Payment Summary */}
          <div className="space-y-3 border-t border-slate-200 bg-slate-50/70 p-4">
            {/* Discount & VAT Row */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Discount
                </label>
                <div className="flex rounded-lg border border-slate-200 bg-white">
                  <input
                    type="number"
                    min="0"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-l-lg px-2.5 py-1.5 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDiscountType((prev) =>
                        prev === "flat" ? "percent" : "flat",
                      )
                    }
                    className="border-l border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-r-lg"
                  >
                    {discountType === "flat" ? "৳" : "%"}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  VAT (%)
                </label>
                <select
                  value={vatPercent}
                  onChange={(e) => setVatPercent(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value={0}>0% (No VAT)</option>
                  <option value={5}>5% VAT</option>
                  <option value={7.5}>7.5% VAT</option>
                </select>
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-1.5 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatBDT(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-{formatBDT(totals.discountAmount)}</span>
                </div>
              )}
              {totals.vatAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>VAT ({vatPercent}%)</span>
                  <span>+{formatBDT(totals.vatAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Grand Total</span>
                <span className="text-indigo-700">
                  {formatBDT(totals.grandTotal)}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
                Payment Method
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: "Cash", icon: Banknote },
                    { id: "bKash", icon: Wallet },
                    { id: "Nagad", icon: Wallet },
                    { id: "Card", icon: CreditCard },
                  ] as { id: PaymentMethod; icon: React.ElementType }[]
                ).map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-xs font-semibold transition ${
                        active
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {pm.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount Received & Change */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Amount Paid (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={amountPaidInput}
                  onChange={(e) => setAmountPaidInput(e.target.value)}
                  placeholder={String(totals.grandTotal)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-col justify-end rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  {totals.changeDue >= 0 ? "Change Return" : "Balance Due"}
                </span>
                <span
                  className={`text-sm font-bold ${
                    totals.changeDue >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {formatBDT(Math.abs(totals.changeDue))}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              Complete Sale & Print Invoice
            </button>
          </div>
        </div>
      </div>

      {/* Printable Invoice Modal */}
      {completedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
            {/* Modal Controls (hidden on print) */}
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-bold">
                  Sale Completed Successfully
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCompletedInvoice(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Printable Receipt Body */}
            <div className="space-y-4 text-sm text-slate-800">
              <div className="text-center">
                <h2 className="text-xl font-bold text-slate-900">
                  SmartZone Mobile
                </h2>
                <p className="text-xs text-slate-500">
                  Level 4, Bashundhara City / Jamuna Future Park • +880
                  1700-000000
                </p>
              </div>

              <div className="flex justify-between border-y border-dashed border-slate-300 py-2.5 text-xs">
                <div>
                  <p>
                    <span className="font-semibold">Invoice:</span>{" "}
                    {completedInvoice.invoiceNo}
                  </p>
                  <p>
                    <span className="font-semibold">Date:</span>{" "}
                    {completedInvoice.date}
                  </p>
                </div>
                <div className="text-right">
                  <p>
                    <span className="font-semibold">Customer:</span>{" "}
                    {completedInvoice.customerName}
                  </p>
                  <p>
                    <span className="font-semibold">Phone:</span>{" "}
                    {completedInvoice.customerPhone}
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
                  {completedInvoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2">
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {item.soldImei} • {item.warranty}
                        </p>
                      </td>
                      <td className="py-2 text-center">{item.qty}</td>
                      <td className="py-2 text-right font-semibold">
                        {formatBDT(item.price * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1 border-t border-dashed border-slate-300 pt-3 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatBDT(completedInvoice.subtotal)}</span>
                </div>
                {completedInvoice.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatBDT(completedInvoice.discountAmount)}</span>
                  </div>
                )}
                {completedInvoice.vatAmount > 0 && (
                  <div className="flex justify-between">
                    <span>VAT</span>
                    <span>+{formatBDT(completedInvoice.vatAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                  <span>Grand Total ({completedInvoice.paymentMethod})</span>
                  <span>{formatBDT(completedInvoice.grandTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Paid</span>
                  <span>{formatBDT(completedInvoice.amountPaid)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {completedInvoice.changeDue >= 0 ? "Change" : "Due"}
                  </span>
                  <span>{formatBDT(Math.abs(completedInvoice.changeDue))}</span>
                </div>
              </div>

              <p className="pt-2 text-center text-[11px] text-slate-400">
                Thank you for shopping with SmartZone Mobile! Keep this invoice
                for warranty support.
              </p>
            </div>

            {/* Print & Close Actions */}
            <div className="mt-6 flex gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setCompletedInvoice(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
