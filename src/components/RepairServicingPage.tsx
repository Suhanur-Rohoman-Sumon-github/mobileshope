import React, { useMemo, useState } from "react";
import {
  Wrench,
  Search,
  Plus,
  Clock,
  CheckCircle2,
  Smartphone,
  User,
  Banknote,
  Printer,
  Eye,
  X,
  PackageCheck,
} from "lucide-react";

type RepairStatus =
  | "Pending"
  | "Diagnosing"
  | "In Repair"
  | "Ready"
  | "Delivered";

interface RepairTicket {
  id: string;
  ticketNo: string;
  createdDate: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  imeiOrSerial: string;
  issue: string;
  technician: string;
  estimatedCost: number;
  advancePaid: number;
  status: RepairStatus;
  notes?: string;
}

const formatBDT = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

const INITIAL_TICKETS: RepairTicket[] = [
  {
    id: "rep-1",
    ticketNo: "REP-1045",
    createdDate: "2026-12-17",
    customerName: "Rafiqul Hasan",
    customerPhone: "01715-221199",
    deviceModel: "iPhone 14 Pro Max",
    imeiOrSerial: "351188092341110",
    issue: "OLED Display Replacement + FaceID check",
    technician: "Sohel Rana",
    estimatedCost: 18500,
    advancePaid: 5000,
    status: "In Repair",
    notes: "Passcode verified with customer; TrueTone to be transferred",
  },
  {
    id: "rep-2",
    ticketNo: "REP-1044",
    createdDate: "2026-12-17",
    customerName: "Nusrat Jahan",
    customerPhone: "01812-778899",
    deviceModel: "Samsung Galaxy A55",
    imeiOrSerial: "354998012345678",
    issue: "Charging Port IC & Sub-board",
    technician: "Imran Hossain",
    estimatedCost: 2400,
    advancePaid: 500,
    status: "Pending",
  },
  {
    id: "rep-3",
    ticketNo: "REP-1043",
    createdDate: "2026-12-16",
    customerName: "Mahmudul Karim",
    customerPhone: "01914-665544",
    deviceModel: "OnePlus 11R",
    imeiOrSerial: "867123059918999",
    issue: "Original Battery Replacement (BLPA05)",
    technician: "Sohel Rana",
    estimatedCost: 3800,
    advancePaid: 1000,
    status: "Ready",
    notes: "Tested 100% fast charging; ready for customer pickup",
  },
  {
    id: "rep-4",
    ticketNo: "REP-1042",
    createdDate: "2026-12-15",
    customerName: "Shafiqul Alam",
    customerPhone: "01671-112233",
    deviceModel: "Xiaomi Redmi Note 13",
    imeiOrSerial: "864002198811555",
    issue: "Water Damage Motherboard Cleaning",
    technician: "Imran Hossain",
    estimatedCost: 2800,
    advancePaid: 2800,
    status: "Delivered",
  },
  {
    id: "rep-5",
    ticketNo: "REP-1041",
    createdDate: "2026-12-16",
    customerName: "Tasnim Akter",
    customerPhone: "01799-887711",
    deviceModel: "Google Pixel 8",
    imeiOrSerial: "356991042218333",
    issue: "Network Signal Drop / Baseband Check",
    technician: "Sohel Rana",
    estimatedCost: 4500,
    advancePaid: 0,
    status: "Diagnosing",
  },
];

const STATUS_STYLE: Record<RepairStatus, string> = {
  Pending: "bg-slate-200 text-slate-700",
  Diagnosing: "bg-purple-100 text-purple-700",
  "In Repair": "bg-amber-100 text-amber-700",
  Ready: "bg-emerald-100 text-emerald-700",
  Delivered: "bg-indigo-100 text-indigo-700",
};

export const RepairServicingPage: React.FC = () => {
  const [tickets, setTickets] = useState<RepairTicket[]>(INITIAL_TICKETS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | RepairStatus>("All");

  // Job Sheet Modal
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Add Repair Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formCustomer, setFormCustomer] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formDevice, setFormDevice] = useState("");
  const [formImei, setFormImei] = useState("");
  const [formIssue, setFormIssue] = useState("");
  const [formTech, setFormTech] = useState("Sohel Rana");
  const [formEstimate, setFormEstimate] = useState("");
  const [formAdvance, setFormAdvance] = useState("0");
  const [formNotes, setFormNotes] = useState("");

  // KPIs
  const stats = useMemo(() => {
    const active = tickets.filter(
      (t) =>
        t.status === "Pending" ||
        t.status === "Diagnosing" ||
        t.status === "In Repair",
    ).length;
    const ready = tickets.filter((t) => t.status === "Ready").length;
    const collectedRevenue = tickets.reduce((sum, t) => sum + t.advancePaid, 0);
    const pendingBalance = tickets
      .filter((t) => t.status !== "Delivered")
      .reduce(
        (sum, t) => sum + Math.max(0, t.estimatedCost - t.advancePaid),
        0,
      );

    return { active, ready, collectedRevenue, pendingBalance };
  }, [tickets]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.ticketNo.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerPhone.toLowerCase().includes(q) ||
        t.deviceModel.toLowerCase().includes(q) ||
        t.imeiOrSerial.toLowerCase().includes(q) ||
        t.issue.toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId],
  );

  const updateStatus = (id: string, status: RepairStatus) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              advancePaid:
                status === "Delivered" ? t.estimatedCost : t.advancePaid,
            }
          : t,
      ),
    );
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomer.trim() || !formDevice.trim() || !formIssue.trim()) return;

    const est = Math.max(0, Number(formEstimate) || 0);
    const adv = Math.min(est, Math.max(0, Number(formAdvance) || 0));

    const newTicket: RepairTicket = {
      id: `rep-${Date.now()}`,
      ticketNo: `REP-${Math.floor(1050 + Math.random() * 899)}`,
      createdDate: new Date().toISOString().slice(0, 10),
      customerName: formCustomer.trim(),
      customerPhone: formPhone.trim() || "N/A",
      deviceModel: formDevice.trim(),
      imeiOrSerial: formImei.trim() || "N/A",
      issue: formIssue.trim(),
      technician: formTech.trim() || "Assigned Desk",
      estimatedCost: est,
      advancePaid: adv,
      status: "Pending",
      notes: formNotes.trim() || undefined,
    };

    setTickets((prev) => [newTicket, ...prev]);
    setFormCustomer("");
    setFormPhone("");
    setFormDevice("");
    setFormImei("");
    setFormIssue("");
    setFormEstimate("");
    setFormAdvance("0");
    setFormNotes("");
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Repair & Servicing
          </h1>
          <p className="text-sm text-slate-500">
            Log customer repair jobs, assign technicians, and print pickup slips
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Repair Ticket
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Active Bench Jobs
            </span>
            <Wrench className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.active} Devices
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pending, diagnosing, repairing
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Ready for Pickup
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {stats.ready} Devices
          </p>
          <p className="mt-1 text-xs text-slate-500">Notify customers</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Collected Payments
            </span>
            <Banknote className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.collectedRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Advances & settled jobs</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              Receivable on Pickup
            </span>
            <Clock className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBDT(stats.pendingBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Due from open tickets</p>
        </div>
      </div>

      {/* Search & Status Tabs */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between print:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ticket #, customer, phone, device, or IMEI..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              "All",
              "Pending",
              "Diagnosing",
              "In Repair",
              "Ready",
              "Delivered",
            ] as const
          ).map((st) => (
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
          ))}
        </div>
      </div>

      {/* Repair Tickets Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm print:hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Ticket & Date</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Device & Issue</th>
                <th className="px-5 py-3.5 font-semibold">Estimate & Due</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">
                  Job Sheet
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No repair tickets match your search.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => {
                  const balance = Math.max(
                    0,
                    ticket.estimatedCost - ticket.advancePaid,
                  );

                  return (
                    <tr key={ticket.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-bold text-indigo-700">
                          {ticket.ticketNo}
                        </p>
                        <p className="text-xs text-slate-400">
                          {ticket.createdDate}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {ticket.customerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {ticket.customerPhone}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {ticket.deviceModel}
                        </p>
                        <p className="text-xs text-slate-600">{ticket.issue}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Tech: {ticket.technician}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {formatBDT(ticket.estimatedCost)}
                        </p>
                        {balance > 0 ? (
                          <p className="text-xs font-medium text-amber-600">
                            Due: {formatBDT(balance)}
                          </p>
                        ) : (
                          <p className="text-xs font-medium text-emerald-600">
                            Paid
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={ticket.status}
                          onChange={(e) =>
                            updateStatus(
                              ticket.id,
                              e.target.value as RepairStatus,
                            )
                          }
                          aria-label={`Status for ${ticket.ticketNo}`}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                            STATUS_STYLE[ticket.status]
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Diagnosing">Diagnosing</option>
                          <option value="In Repair">In Repair</option>
                          <option value="Ready">Ready</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTicketId(ticket.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Slip
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Job Sheet / Customer Claim Slip Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  STATUS_STYLE[selectedTicket.status]
                }`}
              >
                {selectedTicket.status}
              </span>
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              <div className="text-center">
                <h2 className="text-lg font-bold text-slate-900">
                  SmartZone Mobile — Repair Slip
                </h2>
                <p className="text-slate-500">
                  Service Desk • +880 1700-000000
                </p>
              </div>

              <div className="flex justify-between border-y border-dashed border-slate-300 py-2">
                <div>
                  <p className="font-mono font-bold text-slate-900">
                    {selectedTicket.ticketNo}
                  </p>
                  <p>Date: {selectedTicket.createdDate}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    Tech: {selectedTicket.technician}
                  </p>
                  <p>Status: {selectedTicket.status}</p>
                </div>
              </div>

              <div className="space-y-1.5 rounded-lg border border-slate-200 p-3">
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {selectedTicket.customerName} ({selectedTicket.customerPhone})
                </p>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Smartphone className="h-3.5 w-3.5 text-slate-400" />
                  {selectedTicket.deviceModel}
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  IMEI / Serial: {selectedTicket.imeiOrSerial}
                </p>
                <p className="pt-1 text-slate-800">
                  <span className="font-semibold">Reported Issue:</span>{" "}
                  {selectedTicket.issue}
                </p>
                {selectedTicket.notes && (
                  <p className="text-slate-500">
                    <span className="font-semibold">Notes:</span>{" "}
                    {selectedTicket.notes}
                  </p>
                )}
              </div>

              <div className="space-y-1 border-t border-dashed border-slate-300 pt-2.5">
                <div className="flex justify-between">
                  <span>Estimated Service Cost</span>
                  <span className="font-semibold">
                    {formatBDT(selectedTicket.estimatedCost)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Advance / Paid</span>
                  <span>{formatBDT(selectedTicket.advancePaid)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                  <span>Balance Due</span>
                  <span>
                    {formatBDT(
                      Math.max(
                        0,
                        selectedTicket.estimatedCost -
                          selectedTicket.advancePaid,
                      ),
                    )}
                  </span>
                </div>
              </div>

              <p className="pt-1 text-center text-[11px] text-slate-400">
                Please bring this slip when collecting your repaired device.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 print:hidden">
              {selectedTicket.status !== "Delivered" && (
                <button
                  type="button"
                  onClick={() => updateStatus(selectedTicket.id, "Delivered")}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <PackageCheck className="h-3.5 w-3.5" />
                  Collect Balance & Deliver
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Repair Ticket Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Log New Repair Ticket
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Customer Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formCustomer}
                    onChange={(e) => setFormCustomer(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Device Model *
                  </label>
                  <input
                    required
                    type="text"
                    value={formDevice}
                    onChange={(e) => setFormDevice(e.target.value)}
                    placeholder="e.g., iPhone 15 Pro"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    IMEI / Serial
                  </label>
                  <input
                    type="text"
                    value={formImei}
                    onChange={(e) => setFormImei(e.target.value)}
                    placeholder="Optional IMEI"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Issue / Service Required *
                </label>
                <input
                  required
                  type="text"
                  value={formIssue}
                  onChange={(e) => setFormIssue(e.target.value)}
                  placeholder="e.g., Broken display, battery drain, charging IC"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Technician
                  </label>
                  <input
                    type="text"
                    value={formTech}
                    onChange={(e) => setFormTech(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Estimate (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formEstimate}
                    onChange={(e) => setFormEstimate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Advance (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formAdvance}
                    onChange={(e) => setFormAdvance(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Technician Notes / Lock Code
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional passcode or device condition notes"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
