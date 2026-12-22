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
  MapPin,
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
  customerAddress: string;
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

const formatAmountPlain = (amount: number) =>
  new Intl.NumberFormat("en-BD").format(Math.round(amount));

const numberToWordsBDT = (amount: number): string => {
  const num = Math.round(amount);
  if (num === 0) return "Zero Taka Only";

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const twoDigits = (n: number): string => {
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? " " + ones[n % 10] : ""}`;
  };

  const threeDigits = (n: number): string => {
    if (n === 0) return "";
    if (n < 100) return twoDigits(n);
    return `${ones[Math.floor(n / 100)]} Hundred${
      n % 100 ? " " + twoDigits(n % 100) : ""
    }`;
  };

  let result = "";
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const rest = num % 1000;

  if (crore > 0) result += `${threeDigits(crore)} Crore `;
  if (lakh > 0) result += `${twoDigits(lakh)} Lakh `;
  if (thousand > 0) result += `${twoDigits(thousand)} Thousand `;
  if (rest > 0) result += `${threeDigits(rest)}`;

  return `${result.trim()} Taka Only`;
};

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
  const [customerAddress, setCustomerAddress] = useState("");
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
    setCustomerAddress("");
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
      invoiceNo: `${new Date().getFullYear()}-${String(
        Math.floor(1000 + Math.random() * 9000),
      )}`,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      customerName: customerName.trim() || "Walk-in Customer",
      customerAddress: customerAddress.trim() || "Dhaka, Bangladesh",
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
              <div className="relative sm:col-span-2">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Customer Address (Optional)"
                  className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="max-h-80 flex-1 divide-y divide-slate-100 overflow-y-auto p-4">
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
                    className="rounded-r-lg border-l border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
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

      {/* Printable Cash Memo Modal */}
      {completedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:shadow-none">
            {/* Modal Controls (hidden on print) */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 print:hidden">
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

            {/* CASH MEMO SHEET */}
            <div
              className="bg-white text-slate-900"
              style={{
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              {/* Two-Tone Header Banner */}
              <div className="relative flex min-h-[118px] items-stretch overflow-hidden bg-white">
                {/* Left Dark Navy Block */}
                <div className="relative z-10 flex w-[52%] flex-col justify-center bg-[#132642] px-6 py-4 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                    CALL NOW
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm font-bold tracking-wide">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#132642]">
                      <Phone className="h-2.5 w-2.5" />
                    </span>
                    <span>+880 1303-373523</span>
                  </div>
                  <p className="mt-2 text-[10px] font-semibold uppercase leading-tight text-slate-100">
                    MOTALEB PLAZA SHOPPING MALL.
                  </p>
                  <p className="text-[10px] leading-tight text-slate-300">
                    Level#05 shop, Lift#04, Elephant Road/Bangla Motor, Dhaka,
                    Bangladesh.
                  </p>
                </div>

                {/* Folded Ribbon Accent Behind Overlap */}
                <div
                  className="absolute left-[48%] top-2 z-0 h-14 w-16 bg-[#2c7cb0]"
                  style={{ transform: "skewY(22deg)" }}
                />

                {/* Right Cyan Banner Overlapping Left Block */}
                <div className="relative z-20 -ml-10 my-auto flex flex-1 flex-col items-center justify-center bg-[#4F39F6] px-5 py-4 text-center shadow-md">
                  <h2 className="text-lg font-extrabold uppercase tracking-wide text-white sm:text-xl">
                    Phone Planet
                  </h2>
                  <div className="mt-1.5 bg-[#132642] px-3 py-0.5 text-[10px] font-medium tracking-wide text-white">
                    Buy sell || Repair || Service || Accessories || Warranty
                  </div>
                </div>
              </div>

              {/* Memo Body */}
              <div className="px-6 pb-6 pt-4">
                {/* Centered CASH MEMO Badge */}
                <div className="mb-5 flex justify-center">
                  <span className="bg-[#132642] px-5 py-1 text-sm font-extrabold uppercase tracking-widest text-white">
                    CASH MEMO
                  </span>
                </div>

                {/* Customer & Memo Metadata */}
                <div className="space-y-2.5 text-xs font-semibold text-[#132642]">
                  {/* SL NO & DATE */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="uppercase">SL NO.</span>
                      <span className="border-b border-slate-400 px-2 font-mono text-xs font-bold text-slate-800">
                        {completedInvoice.invoiceNo}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="uppercase">DATE</span>
                      <span className="min-w-[130px] border border-slate-400 px-2.5 py-0.5 text-center font-mono text-xs font-semibold text-slate-800">
                        {completedInvoice.date}
                      </span>
                    </div>
                  </div>

                  {/* NAME */}
                  <div className="flex items-baseline gap-2">
                    <span className="shrink-0 uppercase">NAME:</span>
                    <span className="flex-1 border-b border-slate-400 pb-0.5 font-medium text-slate-900">
                      {completedInvoice.customerName}
                    </span>
                  </div>

                  {/* ADDRESS */}
                  <div className="flex items-baseline gap-2">
                    <span className="shrink-0 uppercase">ADDRESS:</span>
                    <span className="flex-1 border-b border-slate-400 pb-0.5 font-medium text-slate-900">
                      {completedInvoice.customerAddress}
                    </span>
                  </div>

                  {/* CUSTOMER MOBILE NO */}
                  <div className="flex items-baseline gap-2">
                    <span className="shrink-0 uppercase">
                      CUSTOMER MOBILE NO:
                    </span>
                    <span className="flex-1 border-b border-slate-400 pb-0.5 font-mono font-medium text-slate-900">
                      {completedInvoice.customerPhone}
                    </span>
                  </div>
                </div>

                {/* Main Bordered Table */}
                <div className="mt-4 border border-slate-500 h-full">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-500 bg-slate-200 text-[#132642]">
                        <th className="w-10 border-r border-slate-500 py-1.5 text-center font-bold uppercase">
                          SL
                        </th>
                        <th className="border-r border-slate-500 px-3 py-1.5 text-center font-bold uppercase">
                          DESCRIPTION
                        </th>
                        <th className="w-14 border-r border-slate-500 py-1.5 text-center font-bold uppercase">
                          QTY
                        </th>
                        <th className="w-24 border-r border-slate-500 px-2 py-1.5 text-center font-bold uppercase">
                          RATE
                        </th>
                        <th className="w-28 px-2 py-1.5 text-center font-bold uppercase">
                          AMOUNT
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {completedInvoice.items.map((item, idx) => (
                        <tr key={item.id} className="align-top text-slate-900">
                          <td className="border-r border-slate-500 py-2 text-center font-semibold">
                            {idx + 1}
                          </td>
                          <td className="border-r border-slate-500 px-3 py-2">
                            <p className="font-semibold text-slate-900">
                              {item.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-500">
                              IMEI/SKU: {item.soldImei} • {item.warranty}
                            </p>
                          </td>
                          <td className="border-r border-slate-500 py-2 text-center font-semibold">
                            {item.qty}
                          </td>
                          <td className="border-r border-slate-500 px-2 py-2 text-right">
                            {formatAmountPlain(item.price)}
                          </td>
                          <td className="px-2 py-2 text-right font-semibold">
                            {formatAmountPlain(item.price * item.qty)}
                          </td>
                        </tr>
                      ))}

                      {/* Empty Spacer Row so the Memo maintains classic height */}
                      <tr className="h-32">
                        <td className="border-r border-slate-500" />
                        <td className="border-r border-slate-500" />
                        <td className="border-r border-slate-500" />
                        <td className="border-r border-slate-500" />
                        <td />
                      </tr>

                      {/* Optional Discount / VAT Rows */}
                      {(completedInvoice.discountAmount > 0 ||
                        completedInvoice.vatAmount > 0) && (
                        <>
                          <tr className="border-t border-slate-400 text-[11px] text-slate-700">
                            <td className="border-r border-slate-500" />
                            <td className="border-r border-slate-500" />
                            <td
                              colSpan={2}
                              className="border-r border-slate-500 px-2 py-1 text-right font-semibold uppercase"
                            >
                              Subtotal
                            </td>
                            <td className="px-2 py-1 text-right font-semibold">
                              {formatAmountPlain(completedInvoice.subtotal)}
                            </td>
                          </tr>
                          {completedInvoice.discountAmount > 0 && (
                            <tr className="border-t border-slate-300 text-[11px] text-emerald-700">
                              <td className="border-r border-slate-500" />
                              <td className="border-r border-slate-500" />
                            </tr>
                          )}
                          {completedInvoice.vatAmount > 0 && (
                            <tr className="border-t border-slate-300 text-[11px] text-slate-700">
                              <td className="border-r border-slate-500" />
                              <td className="border-r border-slate-500" />
                              <td
                                colSpan={2}
                                className="border-r border-slate-500 px-2 py-1 text-right font-semibold uppercase"
                              >
                                VAT
                              </td>
                              <td className="px-2 py-1 text-right font-semibold">
                                +{formatAmountPlain(completedInvoice.vatAmount)}
                              </td>
                            </tr>
                          )}
                        </>
                      )}

                      {/* TOTAL AMOUNT Row */}
                      <tr className="border-t border-slate-500 bg-slate-50/70">
                        <td className="border-r border-slate-500 py-1.5" />
                        <td className="border-r border-slate-500 px-3 py-1.5 text-[10px] text-slate-500">
                          Paid via {completedInvoice.paymentMethod}:{" "}
                          {formatBDT(completedInvoice.amountPaid)} •{" "}
                          {completedInvoice.changeDue >= 0 ? "Change" : "Due"}:{" "}
                          {formatBDT(Math.abs(completedInvoice.changeDue))}
                        </td>
                        <td
                          colSpan={2}
                          className="border-r border-slate-500 px-2 py-1.5 text-center text-[11px] font-extrabold uppercase text-[#132642]"
                        >
                          TOTAL AMOUNT
                        </td>
                        <td className="px-2 py-1.5 text-right text-sm font-extrabold text-[#132642]">
                          {formatBDT(completedInvoice.grandTotal)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* AMOUNT IN WORDS Bar */}
                <div className="mt-3 flex items-center gap-2">
                  <span className="shrink-0 bg-[#132642] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    AMOUNT IN WORDS:
                  </span>
                  <span className="flex-1 border-b border-slate-400 pb-0.5 text-xs font-semibold text-slate-800">
                    {numberToWordsBDT(completedInvoice.grandTotal)}
                  </span>
                </div>

                {/* Footer & Signature */}
                <div className="mt-10 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] text-slate-500">
                      Sold items are non-returnable, except for warranty claims
                      or manufacturing defects.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Warranty is applicable only to products specifically
                      mentioned on this memo.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Physical damage, water damage, burning and misuse are not
                      covered under warranty.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Please check the product properly before leaving the shop.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Warranty claims must be accompanied by the original cash
                      memo.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Any warranty service is subject to the agreed warranty
                      period and conditions.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Accessories carry no warranty unless specifically
                      mentioned.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Please keep this cash memo for future reference.
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Thank You for Choosing Phone Planet !
                    </p>
                  </div>
                </div>
                <div className="mt-10 flex items-end justify-between gap-6">
                  <div className="flex items-end gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#132642]">
                      Customer
                    </span>
                    <span className="inline-block w-36 border-b border-slate-500" />
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#132642]">
                      Shop Signature
                    </span>
                    <span className="inline-block w-36 border-b border-slate-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Print & Close Actions */}
            <div className="flex gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#132642] py-2.5 text-sm font-semibold text-white hover:bg-[#1b355c]"
              >
                <Printer className="h-4 w-4" />
                Print Cash Memo
              </button>
              <button
                type="button"
                onClick={() => setCompletedInvoice(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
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
