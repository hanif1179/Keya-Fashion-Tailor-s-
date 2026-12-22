import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Compass,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Receipt,
  Ruler,
  Search,
  Settings,
  Shirt,
  ShoppingBag,
  Sun,
  Truck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './components/AppContext';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import { SMSWhatsAppModal } from './components/SMSWhatsAppModal';
import { CashMemoModal } from './components/CashMemoModal';
import { PinLockScreen } from './components/PinLockScreen';
import { GlobalSearchModal } from './pages/GlobalSearchModal';
import { NotificationsPanel } from './pages/NotificationsPanel';
import { DashboardPage } from './pages/DashboardPage';
import { CustomersPage } from './pages/CustomersPage';
import { OrdersPage } from './pages/OrdersPage';
import { GarmentsPage } from './pages/GarmentsPage';
import { MeasurementsPage } from './pages/MeasurementsPage';
import { PatternGeneratorPage } from './pages/PatternGeneratorPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { AccountingPage } from './pages/AccountingPage';
import { InventoryPage } from './pages/InventoryPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { ReportsPage } from './pages/ReportsPage';
import { SMSCenterPage } from './pages/SMSCenterPage';
import { SettingsPage } from './pages/SettingsPage';
import { PageRoute } from './types';

const NAV_ITEMS: Array<{ id: PageRoute; bn: string; en: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', bn: 'ড্যাশবোর্ড', en: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', bn: 'অর্ডার', en: 'Orders', icon: ShoppingBag },
  { id: 'customers', bn: 'কাস্টমার', en: 'Customers', icon: Users },
  { id: 'garments', bn: 'পোশাকের ধরন', en: 'Garments', icon: Shirt },
  { id: 'measurements', bn: 'মাপ', en: 'Measurements', icon: Ruler },
  { id: 'patterns', bn: 'প্যাটার্ন', en: 'Pattern Gen', icon: Compass },
  { id: 'delivery', bn: 'ডেলিভারি', en: 'Delivery', icon: Truck },
  { id: 'accounting', bn: 'আয়-ব্যয়', en: 'Accounting', icon: Wallet },
  { id: 'inventory', bn: 'ইনভেন্টরি', en: 'Inventory', icon: Package },
  { id: 'employees', bn: 'কর্মচারী', en: 'Employees', icon: Users },
  { id: 'sms', bn: 'এসএমএস', en: 'SMS & WA', icon: MessageSquare },
  { id: 'reports', bn: 'রিপোর্ট', en: 'Reports', icon: BarChart3 },
  { id: 'settings', bn: 'সেটিংস', en: 'Settings', icon: Settings },
];

const AppShell: React.FC = () => {
  const {
    loading,
    page,
    setPage,
    lang,
    settings,
    stats,
    updateSettings,
    setSearchOpen,
    setNotifOpen,
    toasts,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const alertCount = stats.overdueOrders + stats.todaysDelivery + stats.lowStockCount;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B1F3A] text-white gap-4">
        <img
          src={settings.shopLogo}
          alt={settings.shopName}
          className="w-16 h-16 rounded-2xl border-2 border-[#D4A017] object-cover"
        />
        <p className="text-sm font-semibold text-[#E5B732]">Keya Tailor&apos;s Management</p>
        <p className="text-xs text-slate-300">Loading local database...</p>
      </div>
    );
  }

  if (settings.adminPin && !unlocked) {
    return (
      <PinLockScreen
        pin={settings.adminPin}
        shopName={settings.shopName}
        shopLogo={settings.shopLogo}
        lang={lang}
        onUnlock={() => setUnlocked(true)}
      />
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <DashboardPage />;
      case 'customers': return <CustomersPage />;
      case 'orders': return <OrdersPage />;
      case 'garments': return <GarmentsPage />;
      case 'measurements': return <MeasurementsPage />;
      case 'patterns': return <PatternGeneratorPage />;
      case 'delivery': return <DeliveryPage />;
      case 'accounting': return <AccountingPage />;
      case 'inventory': return <InventoryPage />;
      case 'employees': return <EmployeesPage />;
      case 'sms': return <SMSCenterPage />;
      case 'reports': return <ReportsPage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] dark:bg-[#071426] text-[#0B1F3A] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B1F3A] text-white border-r border-[#193B68] sticky top-0 h-screen">
        <div className="p-4 flex items-center gap-3 border-b border-white/10">
          <img
            src={settings.shopLogo}
            alt={settings.shopName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl border border-[#D4A017] object-cover shrink-0 bg-[#071426]"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">Keya Tailor&apos;s</p>
            <p className="text-[11px] text-[#E5B732] truncate">{lang === 'bn' ? 'ব্যবস্থাপনা সিস্টেম' : 'Management'}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4A017] text-[#0B1F3A] font-bold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{lang === 'bn' ? item.bn : item.en}</span>
                {item.id === 'delivery' && stats.todaysDelivery + stats.overdueOrders > 0 && (
                  <span className={`ml-auto font-mono text-[11px] font-bold ${active ? 'text-[#0B1F3A]' : 'text-[#E5B732]'}`}>
                    {stats.todaysDelivery + stats.overdueOrders}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 text-[11px] text-slate-400">
          <p className="truncate font-medium text-slate-300">{settings.shopName}</p>
          <p className="truncate">Kashimpur, Gazipur</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (compact, clean) */}
        <header className="no-print sticky top-0 z-30 h-14 px-4 lg:px-6 flex items-center justify-between gap-3 bg-white/95 dark:bg-[#0B1F3A]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#193B68]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm sm:text-base text-[#0B1F3A] dark:text-white truncate whitespace-nowrap">
              {NAV_ITEMS.find((n) => n.id === page)?.[lang] || settings.shopName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton lang={lang} compact />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-200 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-200 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ language: lang === 'bn' ? 'en' : 'bn' })}
              className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-bold hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Toggle theme"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-[#E5B732] cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 compact tabs, stays well under 15% cap) */}
      <nav className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 dark:bg-[#0B1F3A]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#193B68] grid grid-cols-5">
        {([
          { id: 'dashboard', label: lang === 'bn' ? 'হোম' : 'Home', icon: Home },
          { id: 'orders', label: lang === 'bn' ? 'অর্ডার' : 'Orders', icon: Receipt },
          { id: 'customers', label: lang === 'bn' ? 'কাস্টমার' : 'Clients', icon: Users },
          { id: 'patterns', label: lang === 'bn' ? 'প্যাটার্ন' : 'Pattern', icon: Compass },
        ] as const).map((t) => {
          const Icon = t.icon;
          const active = page === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setPage(t.id)}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#B8870B] dark:text-[#E5B732]' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{t.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-slate-500 dark:text-slate-300 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{lang === 'bn' ? 'আরও' : 'More'}</span>
        </button>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-50 bg-black/60 flex"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full bg-[#0B1F3A] text-white flex flex-col shadow-2xl">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img src={settings.shopLogo} alt="Logo" className="w-9 h-9 rounded-lg border border-[#D4A017] object-cover" />
                <span className="font-bold text-sm">{settings.shopName}</span>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                      active ? 'bg-[#D4A017] text-[#0B1F3A] font-bold' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{lang === 'bn' ? item.bn : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Global Overlays */}
      <SMSWhatsAppModal />
      <CashMemoModal />
      <GlobalSearchModal />
      <NotificationsPanel />
      <OfflineBanner lang={lang} />

      {/* Toast Stack */}
      <div className="no-print fixed top-16 right-4 z-[80] space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-white pointer-events-auto ${
              t.type === 'error' ? 'bg-rose-600' : t.type === 'info' ? 'bg-[#0B1F3A] border border-[#D4A017]/50' : 'bg-emerald-600'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
