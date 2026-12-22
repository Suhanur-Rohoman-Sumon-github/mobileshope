import { useState } from "react";
import { Sidebar, type NavId } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { POSBilling } from "./components/POSBilling";
import { DevicesPage } from "./components/DevicesPage";
import { AccessoriesPage } from "./components/AccessoriesPage";
import { ImeiStockPage } from "./components/ImeiStockPage";
import { LowStockAlertsPage } from "./components/LowStockAlertsPage";
import { SalesInvoicesPage } from "./components/SalesInvoicesPage";
import { PurchasesSuppliersPage } from "./components/PurchasesSuppliersPage";
import { RepairServicingPage } from "./components/RepairServicingPage";
import { CustomersWarrantyPage } from "./components/CustomersWarrantyPage";
import { ReportsProfitPage } from "./components/ReportsProfitPage";
import { ShopSettingsPage } from "./components/ShopSettingsPage";

export function App() {
  const [activePage, setActivePage] = useState<NavId>("dashboard");
  const [shopName, setShopName] = useState("SmartZone Mobile");
  const [ownerName, setOwnerName] = useState("Tariqul Islam");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard onNavigate={setActivePage} />;
      case "pos":
        return <POSBilling />;
      case "devices":
        return <DevicesPage onNavigate={setActivePage} />;
      case "accessories":
        return <AccessoriesPage onNavigate={setActivePage} />;
      // case "imei":
      //   return <ImeiStockPage />;
      // case "low-stock":
      //   return <LowStockAlertsPage onNavigate={setActivePage} />;
      case "sales":
        return <SalesInvoicesPage onNavigate={setActivePage} />;
      // case "suppliers":
      //   return <PurchasesSuppliersPage />;
      case "repairs":
        return <RepairServicingPage />;
      case "customers":
        return <CustomersWarrantyPage />;
      case "reports":
        return <ReportsProfitPage />;
      case "settings":
        return (
          <ShopSettingsPage
            shopName={shopName}
            ownerName={ownerName}
            onUpdateBranding={(newShop, newOwner) => {
              setShopName(newShop);
              setOwnerName(newOwner);
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <div className="print:hidden">
        <Sidebar
          activeId={activePage}
          onSelect={setActivePage}
          shopName={shopName}
          userName={ownerName}
          userRole="Owner"
          onLogout={() => console.log("Logged out")}
        />
      </div>

      <main className="flex-1 p-4 sm:p-6">{renderPage()}</main>
    </div>
  );
}

export default App;
