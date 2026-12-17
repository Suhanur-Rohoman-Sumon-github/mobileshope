import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  Smartphone,
  Wrench,
  AlertTriangle,
  Banknote,
  Search,
  Plus,
  Minus,
  ShoppingCart,
  PackagePlus,
  X,
  Barcode,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import type { NavId } from "./Sidebar";

type Timeframe = "today" | "week" | "month";
type ChartMetric = "revenue" | "profit";
type CategoryFilter = "all" | "phone" | "accessory" | "low-stock";
type RepairStatus = "Pending" | "In Repair" | "Ready";

interface InventoryItem {
  id: string;
  name: string;
  brand: string;
  category: "phone" | "accessory";
  imeiOrSku: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
}

interface RepairTicket {
  id: string;
  customer: string;
  device: string;
  issue: string;
  estimate: number;
  status: RepairStatus;
}

interface DashboardProps {
  onNavigate?: (page: NavId) => void;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "1",
    name: "iPhone 16 Pro (256GB)",
    brand: "Apple",
    category: "phone",
    imeiOrSku: "359821094412890",
    buyPrice: 138000,
    sellPrice: 149500,
    stock: 6,
    minStock: 3,
  },
  {
    id: "2",
    name: "Galaxy S25 Ultra (512GB)",
    brand: "Samsung",
    category: "phone",
    imeiOrSku: "354120987731204",
    buyPrice: 129000,
    sellPrice: 142000,
    stock: 2,
    minStock: 4,
  },
  {
    id: "3",
    name: "Redmi Note 14 Pro (8/256GB)",
    brand: "Xiaomi",
    category: "phone",
    imeiOrSku: "867123059918432",
    buyPrice: 31500,
    sellPrice: 35990,
    stock: 14,
    minStock: 5,
  },
  {
    id: "4",
    name: "Pixel 9 (128GB)",
    brand: "Google",
    category: "phone",
    imeiOrSku: "356991042218771",
    buyPrice: 74000,
    sellPrice: 82500,
    stock: 2,
    minStock: 3,
  },
  {
    id: "5",
    name: "Anker 45W GaN Fast Charger",
    brand: "Anker",
    category: "accessory",
    imeiOrSku: "SKU-ANK-45W",
    buyPrice: 1650,
    sellPrice: 2350,
    stock: 24,
    minStock: 8,
  },
  {
    id: "6",
    name: "MagSafe Silicone Case (iPhone 16)",
    brand: "Apple",
    category: "accessory",
    imeiOrSku: "SKU-APL-CASE16",
    buyPrice: 950,
    sellPrice: 1600,
    stock: 3,
    minStock: 6,
  },
];

const INITIAL_REPAIRS: RepairTicket[] = [
  {
    id: "REP-1042",
    customer: "Rafiqul Hasan",
    device: "iPhone 14 Pro Max",
    issue: "OLED Display Replacement",
    estimate: 18500,
    status: "In Repair",
  },
  {
    id: "REP-1043",
    customer: "Nusrat Jahan",
    device: "Samsung A55",
    issue: "Charging Port IC",
    estimate: 2400,
    status: "Pending",
  },
  {
    id: "REP-1044",
    customer: "Mahmudul Karim",
    device: "OnePlus 11R",
    issue: "Battery Replacement",
    estimate: 3800,
    status: "Ready",
  },
];

const CHART_DATA: Record<
  Timeframe,
  {
    label: string;
    growth: string;
    bars: { name: string; revenue: number; profit: number; units: number }[];
  }
> = {
  today: {
    label: "Today (Hourly)",
    growth: "+14.2%",
    bars: [
      { name: "10 AM", revenue: 36000, profit: 4500, units: 2 },
      { name: "12 PM", revenue: 149500, profit: 11500, units: 3 },
      { name: "2 PM", revenue: 84850, profit: 9200, units: 4 },
      { name: "4 PM", revenue: 41200, profit: 5100, units: 5 },
      { name: "6 PM", revenue: 177990, profit: 17490, units: 6 },
      { name: "8 PM", revenue: 71980, profit: 8980, units: 3 },
    ],
  },
  week: {
    label: "Last 7 Days",
    growth: "+9.8%",
    bars: [
      { name: "Sat", revenue: 215000, profit: 24200, units: 9 },
      { name: "Sun", revenue: 184000, profit: 19800, units: 7 },
      { name: "Mon", revenue: 296000, profit: 31500, units: 12 },
      { name: "Tue", revenue: 162000, profit: 18400, units: 8 },
      { name: "Wed", revenue: 342000, profit: 38900, units: 14 },
      { name: "Thu", revenue: 410000, profit: 44600, units: 16 },
      { name: "Fri", revenue: 268000, profit: 29100, units: 11 },
    ],
  },
  month: {
    label: "This Month (Weekly)",
    growth: "+18.4%",
    bars: [
      { name: "Week 1", revenue: 1420000, profit: 158000, units: 54 },
      { name: "Week 2", revenue: 1685000, profit: 184000, units: 62 },
      { name: "Week 3", revenue: 1540000, profit: 171000, units: 58 },
      { name: "Week 4", revenue: 1940000, profit: 216000, units: 71 },
    ],
  },
};

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>("week");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("revenue");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const [inventory, setInventory] =
    useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [repairs, setRepairs] = useState<RepairTicket[]>(INITIAL_REPAIRS);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  // Add Stock Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newCategory, setNewCategory] = useState<"phone" | "accessory">(
    "phone",
  );
  const [newImei, setNewImei] = useState("");
  const [newBuyPrice, setNewBuyPrice] = useState("");
  const [newSellPrice, setNewSellPrice] = useState("");
  const [newStock, setNewStock] = useState("1");

  // Derived KPI Calculations
  const periodStats = useMemo(() => {
    const bars = CHART_DATA[timeframe].bars;
    return {
      totalRevenue: bars.reduce((sum, b) => sum + b.revenue, 0),
      totalProfit: bars.reduce((sum, b) => sum + b.profit, 0),
      totalUnitsSold: bars.reduce((sum, b) => sum + b.units, 0),
    };
  }, [timeframe]);

  const stockStats = useMemo(() => {
    const totalPhones = inventory
      .filter((i) => i.category === "phone")
      .reduce((sum, i) => sum + i.stock, 0);
    const stockValue = inventory.reduce(
      (sum, i) => sum + i.buyPrice * i.stock,
      0,
    );
    const lowStockCount = inventory.filter((i) => i.stock <= i.minStock).length;
    return { totalPhones, stockValue, lowStockCount };
  }, [inventory]);

  const activeRepairsCount = useMemo(
    () => repairs.filter((r) => r.status !== "Ready").length,
    [repairs],
  );

  // Filtered Inventory List
  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.imeiOrSku.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (categoryFilter === "phone") return item.category === "phone";
      if (categoryFilter === "accessory") return item.category === "accessory";
      if (categoryFilter === "low-stock") return item.stock <= item.minStock;
      return true;
    });
  }, [inventory, searchQuery, categoryFilter]);

  // Handlers
  const adjustStock = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item,
      ),
    );
  };

  const cycleRepairStatus = (id: string) => {
    const order: RepairStatus[] = ["Pending", "In Repair", "Ready"];
    setRepairs((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== id) return ticket;
        const nextIdx = (order.indexOf(ticket.status) + 1) % order.length;
        return { ...ticket, status: order[nextIdx] };
      }),
    );
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBrand.trim() || !newImei.trim()) return;

    const item: InventoryItem = {
      id: Date.now().toString(),
      name: newName.trim(),
      brand: newBrand.trim(),
      category: newCategory,
      imeiOrSku: newImei.trim(),
      buyPrice: Number(newBuyPrice) || 0,
      sellPrice: Number(newSellPrice) || 0,
      stock: Math.max(1, Number(newStock) || 1),
      minStock: newCategory === "phone" ? 3 : 6,
    };

    setInventory((prev) => [item, ...prev]);
    setNewName("");
    setNewBrand("");
    setNewImei("");
    setNewBuyPrice("");
    setNewSellPrice("");
    setNewStock("1");
    setIsModalOpen(false);
  };

  const activeBars = CHART_DATA[timeframe].bars;
  const maxBarValue = Math.max(
    ...activeBars.map((b) =>
      chartMetric === "revenue" ? b.revenue : b.profit,
    ),
    1,
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shop Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time mobile stock, IMEI sales, and repair overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Switcher */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
            {(["today", "week", "month"] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  timeframe === tf
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tf === "today" ? "Today" : tf === "week" ? "7 Days" : "Month"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <PackagePlus className="h-4 w-4 text-indigo-600" />
            Add Stock
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("pos")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <ShoppingCart className="h-4 w-4" />
            New Sale (POS)
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Revenue Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Sales Revenue
            </span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <Banknote className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatBDT(periodStats.totalRevenue)}
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600">
              <TrendingUp className="h-3.5 w-3.5" />
              {CHART_DATA[timeframe].growth}
            </span>
            <span className="text-slate-400">
              • {periodStats.totalUnitsSold} units sold
            </span>
          </div>
        </div>

        {/* Phone Stock Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Phones in Stock
            </span>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
              <Smartphone className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {stockStats.totalPhones} Units
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Total inventory value:{" "}
            <span className="font-semibold text-slate-700">
              {formatBDT(stockStats.stockValue)}
            </span>
          </p>
        </div>

        {/* Repairs Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Active Repairs
            </span>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Wrench className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {activeRepairsCount} Devices
          </p>
          <button
            type="button"
            onClick={() => onNavigate?.("repairs")}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            View repair desk
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Low Stock Alert Card */}
        <button
          type="button"
          onClick={() => setCategoryFilter("low-stock")}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-red-300 hover:ring-2 hover:ring-red-100"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Low Stock Alerts
            </span>
            <div className="rounded-lg bg-red-50 p-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {stockStats.lowStockCount} Items
          </p>
          <p className="mt-2 text-xs font-medium text-red-600">
            Click to filter low-stock items below →
          </p>
        </button>
      </div>

      {/* Chart + Repair Queue Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Interactive Bar Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Sales Performance — {CHART_DATA[timeframe].label}
              </h2>
              <p className="text-xs text-slate-500">
                Net Profit:{" "}
                <span className="font-semibold text-emerald-600">
                  {formatBDT(periodStats.totalProfit)}
                </span>
              </p>
            </div>

            <div className="inline-flex self-start rounded-lg bg-slate-100 p-1">
              {(["revenue", "profit"] as ChartMetric[]).map((metric) => (
                <button
                  key={metric}
                  type="button"
                  onClick={() => setChartMetric(metric)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                    chartMetric === metric
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>

          <div className="flex h-60 items-end gap-3 pt-6">
            {activeBars.map((bar, idx) => {
              const val = chartMetric === "revenue" ? bar.revenue : bar.profit;
              const heightPct = Math.max(
                8,
                Math.round((val / maxBarValue) * 100),
              );
              const isHovered = hoveredBar === idx;

              return (
                <div
                  key={bar.name}
                  onMouseEnter={() => setHoveredBar(idx)}
                  onMouseLeave={() => setHoveredBar(null)}
                  className="relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  {/* Hover Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-2 z-10 w-max -translate-y-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg">
                      <p className="font-semibold">{bar.name}</p>
                      <p className="text-slate-300">
                        Rev: {formatBDT(bar.revenue)}
                      </p>
                      <p className="text-emerald-400">
                        Profit: {formatBDT(bar.profit)}
                      </p>
                    </div>
                  )}

                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-12 rounded-t-lg transition-all duration-300 ${
                        chartMetric === "revenue"
                          ? isHovered
                            ? "bg-indigo-700"
                            : "bg-indigo-500"
                          : isHovered
                            ? "bg-emerald-600"
                            : "bg-emerald-500"
                      }`}
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-slate-500">
                    {bar.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Repair Queue */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Repair Queue
              </h2>
              <p className="text-xs text-slate-500">
                Click a status badge to update progress
              </p>
            </div>
            <Wrench className="h-4 w-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            {repairs.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {ticket.device}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ticket.customer} • {ticket.issue}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleRepairStatus(ticket.id)}
                    title="Click to change status"
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                      ticket.status === "Ready"
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                        : ticket.status === "In Repair"
                          ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                          : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                    }`}
                  >
                    {ticket.status === "Ready" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {ticket.status}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono">{ticket.id}</span>
                  <span className="font-semibold text-slate-700">
                    Est. {formatBDT(ticket.estimate)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Inventory & Quick Stock Control Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live Stock & IMEI Lookup
            </h2>
            <p className="text-xs text-slate-500">
              Search devices, filter low stock, or adjust quantities directly
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model, brand, IMEI..."
                className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:w-60"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "phone", label: "Phones" },
                  { id: "accessory", label: "Accessories" },
                  { id: "low-stock", label: "Low Stock" },
                ] as { id: CategoryFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    categoryFilter === tab.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">IMEI / SKU</th>
                <th className="px-5 py-3 font-semibold">Selling Price</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">
                  Stock Control
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    No matching items found. Try clearing your search or filter.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const isOut = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock <= item.minStock;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.brand} •{" "}
                          <span className="capitalize">{item.category}</span>
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                          <Barcode className="h-3.5 w-3.5 text-slate-400" />
                          {item.imeiOrSku}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {formatBDT(item.sellPrice)}
                      </td>
                      <td className="px-5 py-3.5">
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
                              ? "Low Stock"
                              : "In Stock"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, -1)}
                            disabled={item.stock === 0}
                            aria-label={`Decrease stock for ${item.name}`}
                            className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-semibold text-slate-900">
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

      {/* Add Stock Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Add New Stock
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Model / Item Name
                </label>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., iPhone 16 (128GB)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Brand
                  </label>
                  <input
                    required
                    type="text"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="Apple, Samsung..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as "phone" | "accessory")
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="phone">Mobile Phone</option>
                    <option value="accessory">Accessory</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  IMEI / Serial / SKU
                </label>
                <input
                  required
                  type="text"
                  value={newImei}
                  onChange={(e) => setNewImei(e.target.value)}
                  placeholder="15-digit IMEI or SKU"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                    value={newBuyPrice}
                    onChange={(e) => setNewBuyPrice(e.target.value)}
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
                    value={newSellPrice}
                    onChange={(e) => setNewSellPrice(e.target.value)}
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
                    min="1"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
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
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
