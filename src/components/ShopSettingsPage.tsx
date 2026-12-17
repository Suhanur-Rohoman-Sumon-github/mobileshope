import React, { useState } from "react";
import {
  Store,
  Receipt,
  CreditCard,
  Users,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
  Shield,
  Phone,
  MapPin,
  Mail,
} from "lucide-react";

type SettingsTab = "profile" | "billing" | "payments" | "staff";

interface StaffMember {
  id: string;
  name: string;
  role: "Owner" | "Cashier" | "Technician";
  phone: string;
  active: boolean;
}

interface ShopSettingsPageProps {
  shopName: string;
  ownerName: string;
  onUpdateBranding?: (shopName: string, ownerName: string) => void;
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "st-1",
    name: "Tariqul Islam",
    role: "Owner",
    phone: "01711-000001",
    active: true,
  },
  {
    id: "st-2",
    name: "Sohel Rana",
    role: "Technician",
    phone: "01812-445566",
    active: true,
  },
  {
    id: "st-3",
    name: "Nabil Ahmed",
    role: "Cashier",
    phone: "01919-778899",
    active: true,
  },
];

export const ShopSettingsPage: React.FC<ShopSettingsPageProps> = ({
  shopName: initialShopName,
  ownerName: initialOwnerName,
  onUpdateBranding,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [savedBanner, setSavedBanner] = useState(false);

  // Profile State
  const [shopName, setShopName] = useState(initialShopName);
  const [ownerName, setOwnerName] = useState(initialOwnerName);
  const [shopPhone, setShopPhone] = useState("+880 1700-000000");
  const [shopEmail, setShopEmail] = useState("support@smartzonemobile.bd");
  const [shopAddress, setShopAddress] = useState(
    "Level 4, Block B, Bashundhara City Shopping Mall, Dhaka",
  );
  const [binNumber, setBinNumber] = useState("004519822-0102");

  // Billing & Warranty State
  const [invoicePrefix, setInvoicePrefix] = useState("INV-2026-");
  const [defaultVat, setDefaultVat] = useState("0");
  const [defaultWarranty, setDefaultWarranty] = useState("12 Months Official");
  const [lowStockThreshold, setLowStockThreshold] = useState("3");
  const [receiptFooter, setReceiptFooter] = useState(
    "Thank you for shopping with SmartZone Mobile! Keep this invoice for warranty claims.",
  );

  // Payment Channels State
  const [bkashEnabled, setBkashEnabled] = useState(true);
  const [bkashNumber, setBkashNumber] = useState("01700-112233 (Merchant)");
  const [nagadEnabled, setNagadEnabled] = useState(true);
  const [nagadNumber, setNagadNumber] = useState("01800-445566 (Merchant)");
  const [cardEnabled, setCardEnabled] = useState(true);

  // Staff State
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffPhone, setNewStaffPhone] = useState("");
  const [newStaffRole, setNewStaffRole] =
    useState<StaffMember["role"]>("Cashier");

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBranding?.(
      shopName.trim() || "SmartZone Mobile",
      ownerName.trim() || "Shop Admin",
    );
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPhone.trim()) return;

    setStaff((prev) => [
      ...prev,
      {
        id: `st-${Date.now()}`,
        name: newStaffName.trim(),
        phone: newStaffPhone.trim(),
        role: newStaffRole,
        active: true,
      },
    ]);
    setNewStaffName("");
    setNewStaffPhone("");
  };

  const toggleStaffActive = (id: string) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    );
  };

  const removeStaff = (id: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shop Settings</h1>
          <p className="text-sm text-slate-500">
            Configure store branding, invoice defaults, payment numbers, and
            staff
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </div>

      {/* Saved Toast */}
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Settings saved and synced across your store!
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {(
          [
            { id: "profile", label: "Store Profile", icon: Store },
            { id: "billing", label: "Invoice & Warranty", icon: Receipt },
            { id: "payments", label: "Payment Methods", icon: CreditCard },
            { id: "staff", label: "Staff & Roles", icon: Users },
          ] as { id: SettingsTab; label: string; icon: React.ElementType }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Store Profile */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveAll}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 max-w-3xl"
        >
          <h2 className="text-base font-bold text-slate-900">
            Store Branding & Contact
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Shop Name (Shown in Sidebar & Invoices)
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Owner / Manager Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                Hotline / Phone
              </label>
              <input
                type="text"
                value={shopPhone}
                onChange={(e) => setShopPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                Support Email
              </label>
              <input
                type="email"
                value={shopEmail}
                onChange={(e) => setShopEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              Shop Address
            </label>
            <input
              type="text"
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="max-w-xs">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              VAT BIN / Trade License No.
            </label>
            <input
              type="text"
              value={binNumber}
              onChange={(e) => setBinNumber(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </form>
      )}

      {/* TAB 2: Invoice & Warranty Defaults */}
      {activeTab === "billing" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 max-w-3xl">
          <h2 className="text-base font-bold text-slate-900">
            Billing, Tax & Stock Threshold Defaults
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Default POS VAT (%)
              </label>
              <select
                value={defaultVat}
                onChange={(e) => setDefaultVat(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="0">0% (Inclusive / No VAT)</option>
                <option value="5">5% VAT</option>
                <option value="7.5">7.5% VAT</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Default Phone Warranty Label
              </label>
              <input
                type="text"
                value={defaultWarranty}
                onChange={(e) => setDefaultWarranty(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Default Low-Stock Alert Threshold
              </label>
              <input
                type="number"
                min="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Receipt Footer Note
            </label>
            <textarea
              rows={2}
              value={receiptFooter}
              onChange={(e) => setReceiptFooter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* TAB 3: Payment Channels */}
      {activeTab === "payments" && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 max-w-3xl">
          <h2 className="text-base font-bold text-slate-900">
            Accepted Payment Methods
          </h2>

          <div className="space-y-3">
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">bKash Payment</p>
                <p className="text-xs text-slate-500">
                  Mobile wallet merchant / personal account
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  disabled={!bkashEnabled}
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono disabled:bg-slate-100"
                />
                <input
                  type="checkbox"
                  checked={bkashEnabled}
                  onChange={(e) => setBkashEnabled(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">Nagad Payment</p>
                <p className="text-xs text-slate-500">
                  Mobile wallet merchant / personal account
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  disabled={!nagadEnabled}
                  value={nagadNumber}
                  onChange={(e) => setNagadNumber(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono disabled:bg-slate-100"
                />
                <input
                  type="checkbox"
                  checked={nagadEnabled}
                  onChange={(e) => setNagadEnabled(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="font-semibold text-slate-900">
                  Card / POS Terminal (Visa, Mastercard, NexusPay)
                </p>
                <p className="text-xs text-slate-500">
                  Enable card option at POS billing checkout
                </p>
              </div>
              <input
                type="checkbox"
                checked={cardEnabled}
                onChange={(e) => setCardEnabled(e.target.checked)}
                className="h-4 w-4 rounded text-indigo-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Staff & Roles */}
      {activeTab === "staff" && (
        <div className="space-y-4 max-w-3xl">
          <form
            onSubmit={handleAddStaff}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
          >
            <input
              required
              type="text"
              value={newStaffName}
              onChange={(e) => setNewStaffName(e.target.value)}
              placeholder="Staff full name"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              required
              type="tel"
              value={newStaffPhone}
              onChange={(e) => setNewStaffPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={newStaffRole}
              onChange={(e) =>
                setNewStaffRole(e.target.value as StaffMember["role"])
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Cashier">Cashier</option>
              <option value="Technician">Technician</option>
              <option value="Owner">Owner</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Staff
            </button>
          </form>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Staff Member</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Access</th>
                  <th className="px-5 py-3 text-right font-semibold">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((member) => (
                  <tr key={member.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-500">{member.phone}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        <Shield className="h-3 w-3" />
                        {member.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleStaffActive(member.id)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          member.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {member.active ? "Active" : "Disabled"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={member.role === "Owner"}
                        onClick={() => removeStaff(member.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
