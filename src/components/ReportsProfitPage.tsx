import React, { useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Banknote,
  Receipt,
  Wrench,
  Smartphone,
  Headphones,
  Download,
  Printer,
  Plus,
  X,
  Trash2,
  Wallet,
} from "lucide-react";

type Period = "week" | "month" | "quarter";

interface ExpenseItem {
  id: string;
  title: string;
  category: "Rent" | "Salary" | "Utilities" | "Marketing" | "Other";
  date: string;
  amount: number;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(Math.round(amount))}`;

const PERIOD_DATA: Record<
  Period,
  {
    label: string;
    phonesRevenue: number;
    phonesCost: number;
    accessoriesRevenue: number;
    accessoriesCost: number;
    repairsRevenue: number;
    repairsCost: number;
    chart: { label: string; revenue: number; grossProfit: number }[];
  }
> = {
  week: {
    label: "Last 7 Days",
    phonesRevenue: 1485000,
    phonesCost: 1352000,
    accessoriesRevenue: 142000,
    accessoriesCost: 89000,
    repairsRevenue: 78500,
    repairsCost: 34000,
    chart: [
      { label: "Sat", revenue: 215000, grossProfit: 26200 },
      { label: "Sun", revenue: 184000, grossProfit: 22400 },
      { label: "Mon", revenue: 296000, grossProfit: 35800 },
      { label: "Tue", revenue: 162000, grossProfit: 21100 },
      { label: "Wed", revenue: 342000, grossProfit: 43500 },
      { label: "Thu", revenue: 410000, grossProfit: 51200 },
      { label: "Fri", revenue: 268000, grossProfit: 30300 },
    ],
  },
  month: {
    label: "December 2026",
    phonesRevenue: 5840000,
    phonesCost: 5310000,
    accessoriesRevenue: 512000,
    accessoriesCost: 325000,
    repairsRevenue: 295000,
    repairsCost: 122000,
    chart: [
      { label: "Week 1", revenue: 1420000, grossProfit: 176000 },
      { label: "Week 2", revenue: 1685000, grossProfit: 218000 },
      { label: "Week 3", revenue: 1540000, grossProfit: 192000 },
      { label: "Week 4", revenue: 2002000, grossProfit: 244000 },
    ],
  },
  quarter: {
    label: "Q4 2026 (Oct–Dec)",
    phonesRevenue: 16420000,
    phonesCost: 14950000,
    accessoriesRevenue: 1480000,
    accessoriesCost: 940000,
    repairsRevenue: 860000,
    repairsCost: 365000,
    chart: [
      { label: "October", revenue: 5820000, grossProfit: 745000 },
      { label: "November", revenue: 6293000, grossProfit: 830000 },
      { label: "December", revenue: 6647000, grossProfit: 930000 },
    ],
  },
};

const TOP_MODELS = [
  {
    name: "iPhone 16 Pro (256GB)",
    units: 18,
    revenue: 2691000,
    profit: 207000,
  },
  { name: "Redmi Note 14 Pro", units: 42, revenue: 1511580, profit: 188580 },
  { name: "Galaxy S25 Ultra", units: 9, revenue: 1278000, profit: 117000 },
  { name: "Anker 45W GaN Charger", units: 95, revenue: 223250, profit: 66500 },
];

const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: "exp-1",
    title: "Shop Rent (Bashundhara City)",
    category: "Rent",
    date: "2026-12-01",
    amount: 65000,
  },
  {
    id: "exp-2",
    title: "Staff & Technician Salaries (3 Staff)",
    category: "Salary",
    date: "2026-12-05",
    amount: 72000,
  },
  {
    id: "exp-3",
    title: "Electricity & High-Speed Fiber",
    category: "Utilities",
    date: "2026-12-10",
    amount: 9500,
  },
  {
    id: "exp-4",
    title: "Facebook Boost & Reels Ads",
    category: "Marketing",
    date: "2026-12-14",
    amount: 12000,
  },
];

export const ReportsProfitPage: React.FC = () => {
  const [period, setPeriod] = useState<Period>("month");
  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Add Expense Modal
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] =
    useState<ExpenseItem["category"]>("Other");
  const [expAmount, setExpAmount] = useState("");

  const pData = PERIOD_DATA[period];

  const summary = useMemo(() => {
    const grossRevenue =
      pData.phonesRevenue + pData.accessoriesRevenue + pData.repairsRevenue;
    const totalCogs =
      pData.phonesCost + pData.accessoriesCost + pData.repairsCost;
    const grossProfit = grossRevenue - totalCogs;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    const netMarginPct =
      grossRevenue > 0 ? ((netProfit / grossRevenue) * 100).toFixed(1) : "0.0";

    return {
      grossRevenue,
      totalCogs,
      grossProfit,
      totalExpenses,
      netProfit,
      netMarginPct,
    };
  }, [pData, expenses]);

  const categories = useMemo(() => {
    const list = [
      {
        name: "Smartphones",
        icon: Smartphone,
        revenue: pData.phonesRevenue,
        profit: pData.phonesRevenue - pData.phonesCost,
        color: "bg-indigo-500",
      },
      {
        name: "Accessories",
        icon: Headphones,
        revenue: pData.accessoriesRevenue,
        profit: pData.accessoriesRevenue - pData.accessoriesCost,
        color: "bg-sky-500",
      },
      {
        name: "Repair & Servicing",
        icon: Wrench,
        revenue: pData.repairsRevenue,
        profit: pData.repairsRevenue - pData.repairsCost,
        color: "bg-amber-500",
      },
    ];
    return list;
  }, [pData]);

  const maxChartRev = Math.max(...pData.chart.map((c) => c.revenue), 1);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim()) return;

    const newExp: ExpenseItem = {
      id: `exp-${Date.now()}`,
      title: expTitle.trim(),
      category: expCategory,
      date: new Date().toISOString().slice(0, 10),
      amount: Math.max(0, Number(expAmount) || 0),
    };

    setExpenses((prev) => [newExp, ...prev]);
    setExpTitle("");
    setExpAmount("");
    setIsExpModalOpen(false);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleExportReport = () => {
    const rows = [
      ["Period", pData.label],
      ["Gross Revenue", summary.grossRevenue],
      ["Cost of Goods Sold", summary.totalCogs],
      ["Gross Profit", summary.grossProfit],
      ["Operating Expenses", summary.totalExpenses],
      ["Net Profit", summary.netProfit],
      ["Net Margin (%)", `${summary.netMarginPct}%`],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `profit-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Reports & Profit
          </h1>
          <p className="text-sm text-slate-500">
            Profit & Loss statement, category margins, and shop expenses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
            {(
              [
                { id: "week", label: "7 Days" },
                { id: "month", label: "Dec 2026" },
                { id: "quarter", label: "Q4 2026" },
              ] as { id: Period; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  period === p.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
          >
            <Printer className="h-4 w-4" />
            Print P&L
          </button>
        </div>
      </div>

      {/* P&L KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Gross Revenue
            </span>
            <Banknote className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(summary.grossRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{pData.label}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Gross Profit (Before Exp)
            </span>
            <BarChart3 className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(summary.grossProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            COGS: {formatBDT(summary.totalCogs)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Operating Expenses
            </span>
            <Wallet className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {formatBDT(summary.totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {expenses.length} expense entries
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Net Profit
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              summary.netProfit >= 0 ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {formatBDT(summary.netProfit)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Net Margin: {summary.netMarginPct}%
          </p>
        </div>
      </div>

      {/* Chart + Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Revenue vs Gross Profit Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Revenue vs Gross Profit — {pData.label}
              </h2>
              <p className="text-xs text-slate-500">
                Hover bars for exact period figures
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                Profit
              </span>
            </div>
          </div>

          <div className="flex h-60 items-end gap-4 pt-6">
            {pData.chart.map((bar, idx) => {
              const revPct = Math.max(
                10,
                Math.round((bar.revenue / maxChartRev) * 100),
              );
              const profPct = Math.max(
                6,
                Math.round((bar.grossProfit / maxChartRev) * 100),
              );

              return (
                <div
                  key={bar.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  {hoveredIdx === idx && (
                    <div className="absolute -top-2 z-10 w-max -translate-y-full rounded-lg bg-slate-900 px-3 py-1.5 text-xs text-white shadow-lg">
                      <p className="font-semibold">{bar.label}</p>
                      <p className="text-indigo-300">
                        Rev: {formatBDT(bar.revenue)}
                      </p>
                      <p className="text-emerald-400">
                        Profit: {formatBDT(bar.grossProfit)}
                      </p>
                    </div>
                  )}

                  <div className="flex h-full w-full items-end justify-center gap-1.5">
                    <div
                      style={{ height: `${revPct}%` }}
                      className="w-5 rounded-t-md bg-indigo-500 transition-all duration-300 sm:w-7"
                    />
                    <div
                      style={{ height: `${profPct}%` }}
                      className="w-5 rounded-t-md bg-emerald-500 transition-all duration-300 sm:w-7"
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-slate-500">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Revenue by Department
          </h2>
          <p className="mb-5 text-xs text-slate-500">
            Share of revenue & gross profit margin
          </p>

          <div className="space-y-5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const sharePct = Math.round(
                (cat.revenue / summary.grossRevenue) * 100,
              );
              const marginPct = Math.round((cat.profit / cat.revenue) * 100);

              return (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Icon className="h-4 w-4 text-slate-500" />
                      {cat.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatBDT(cat.revenue)} ({sharePct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${sharePct}%` }}
                      className={`h-full rounded-full ${cat.color}`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Gross Profit:{" "}
                    <span className="font-semibold text-emerald-600">
                      {formatBDT(cat.profit)} ({marginPct}% margin)
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Selling Products + Shop Expenses */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Top Selling Models */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Top Selling Models & Gear
              </h2>
              <p className="text-xs text-slate-500">
                Highest profit contributors
              </p>
            </div>
            <Receipt className="h-4 w-4 text-slate-400" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 font-semibold">Item</th>
                  <th className="py-2.5 text-center font-semibold">Units</th>
                  <th className="py-2.5 text-right font-semibold">Revenue</th>
                  <th className="py-2.5 text-right font-semibold">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TOP_MODELS.map((m) => (
                  <tr key={m.name}>
                    <td className="py-3 font-semibold text-slate-900">
                      {m.name}
                    </td>
                    <td className="py-3 text-center">{m.units}</td>
                    <td className="py-3 text-right">{formatBDT(m.revenue)}</td>
                    <td className="py-3 text-right font-bold text-emerald-600">
                      +{formatBDT(m.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operating Expenses Tracker */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Operating Expenses
              </h2>
              <p className="text-xs text-slate-500">
                Deducted from Gross Profit to calculate Net Profit
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsExpModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 print:hidden"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Expense
            </button>
          </div>

          <div className="space-y-2.5">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{exp.title}</p>
                  <p className="text-slate-400">
                    {exp.category} • {exp.date}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-slate-900">
                    {formatBDT(exp.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(exp.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 print:hidden"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isExpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Add Shop Expense
              </h3>
              <button
                type="button"
                onClick={() => setIsExpModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Expense Description *
                </label>
                <input
                  required
                  type="text"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g., Packaging & Courier Bags"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Category
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) =>
                      setExpCategory(e.target.value as ExpenseItem["category"])
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Rent">Rent</option>
                    <option value="Salary">Salary</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Amount (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExpModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
