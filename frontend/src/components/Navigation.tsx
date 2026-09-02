// cspell:ignore Anupriya ANUPRIYA SABAR Panshuahar Anurudh glassmorphism fullscreenchange Khata mera Mujhe chahiye
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Milk, 
  CreditCard, 
  BookOpen, 
  FileSpreadsheet, 
  TrendingUp, 
  Settings, 
  Menu, 
  X, 
  Search, 
  Bell, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  BarChart3, 
  PieChart, 
  PlusCircle, 
  Layers, 
  History, 
  FileText, 
  MessageSquare, 
  ListTodo, 
  Sun, 
  Moon, 
  Calendar, 
  Building2, 
  HelpCircle, 
  Maximize, 
  Minimize, 
  LayoutGrid,
  ArrowRight,
  Sparkles,
  Phone,
  Check,
  Command,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Key,
  ShoppingBag
} from 'lucide-react';
import { logout } from '../services/auth.service';
import { getCustomers } from '../services/customer.service';
import { generateWhatsAppLink } from '../utils/whatsapp';
import { getLicenseStatus, activateLicenseKey, LicenseStatus } from '../services/license.service';

interface NavigationProps {
  children: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [datePart, setDatePart] = useState('');
  const [dayPart, setDayPart] = useState('');
  
  // Responsive sidebar states
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMoreSheet, setShowMoreSheet] = useState(false);

  // Global Universal Search States
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [globalCustomers, setGlobalCustomers] = useState<any[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [searchCategory, setSearchCategory] = useState<'all' | 'customers' | 'pages' | 'actions'>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // License & Subscription status
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus | null>({
    isInitialized: true,
    licenseKey: 'ANP-TRIAL-1789119205-4BB4F99B',
    clientName: 'Anupriya Sabar Dairy',
    clientMobile: '+91 8551693758',
    planType: 'Trial',
    startDate: new Date().toISOString(),
    expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    daysRemaining: 10,
    totalTrialDays: 10,
    daysPassed: 0,
    isTrial: true,
    isActive: true,
    isExpired: false,
    instanceId: 'ANP-INST-A68D5BF5'
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
    } else {
      setIsAuthenticated(true);
    }

    // Load software license status
    getLicenseStatus()
      .then((res) => {
        if (res && res.data) {
          setLicenseStatus(res.data);
        }
      })
      .catch((err) => console.warn('Navigation license status load warning:', err));

    setIsDark(document.documentElement.classList.contains('dark'));
    const today = new Date();
    setDatePart(today.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
    setDayPart(today.toLocaleDateString('en-GB', { weekday: 'long' }));

    // Sidebar collapse state loading
    const saved = localStorage.getItem('sidebar_collapsed');
    if (saved !== null) {
      setIsCollapsed(saved === 'true');
    } else {
      // Default collapsed on tablet screen widths
      setIsCollapsed(window.innerWidth < 1024 && window.innerWidth >= 768);
    }

    // Fullscreen listeners
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleDarkMode = () => {
    const dark = document.documentElement.classList.toggle('dark');
    setIsDark(dark);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch (err) {
      alert('Unable to enter fullscreen mode. Browser restrictions may apply.');
    }
  };

  const handleToggleCollapse = () => {
    const nextVal = !isCollapsed;
    setIsCollapsed(nextVal);
    localStorage.setItem('sidebar_collapsed', String(nextVal));
  };

  // Load customer dataset when search modal is triggered
  useEffect(() => {
    if (showSearchModal) {
      if (globalCustomers.length === 0) {
        setIsLoadingCustomers(true);
        getCustomers()
          .then((res) => {
            setGlobalCustomers(res.data || []);
          })
          .catch((err) => console.error(err))
          .finally(() => setIsLoadingCustomers(false));
      }
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery('');
    }
  }, [showSearchModal, globalCustomers.length]);

  // Global hotkeys (Ctrl+K, Cmd+K, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      } else if (e.key === 'Escape' && showSearchModal) {
        setShowSearchModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSearchModal]);

  const searchablePages = [
    { name: 'Dashboard Overview', path: '/', icon: LayoutDashboard, category: 'Main', desc: 'Daily milk summaries, revenue charts and stats' },
    { name: 'Customers Register', path: '/customers', icon: Users, category: 'Customers', desc: 'Manage client accounts, default rates and balances' },
    { name: 'Customer Ledger (Khata)', path: '/ledger', icon: BookOpen, category: 'Customers', desc: 'Financial audit statement and printable account ledger' },
    { name: 'Milk Entry & Collection', path: '/milk', icon: Milk, category: 'Milk Operations', desc: 'Daily morning & evening milk collection with FAT/SNF' },
    { name: 'Payments Register', path: '/payments', icon: CreditCard, category: 'Finance', desc: 'Record incoming and outgoing cash / online payments' },
    { name: 'Receipts & Vouchers', path: '/receipts', icon: FileText, category: 'Finance', desc: 'Print official payment vouchers and sales memos' },
    { name: 'Invoices & Billing', path: '/invoices', icon: FileSpreadsheet, category: 'Finance', desc: 'Create, audit and print customer monthly bills' },
    { name: 'Sales & Feed Billing', path: '/sales', icon: ShoppingBag, category: 'Finance', desc: 'Cattle feed & dairy product bills, POS sales register' },
    { name: 'Expenses Tracker', path: '/expenses', icon: TrendingUp, category: 'Finance', desc: 'Log cattle feed, operational dairy costs & maintenance' },
    { name: 'Reports & P&L Analytics', path: '/reports', icon: BarChart3, category: 'Reports', desc: 'Profit/Loss graphs, sales trends and financial metrics' },
    { name: 'Business Settings', path: '/settings', icon: Building2, category: 'Settings', desc: 'Default milk rates, dairy info, printing configuration' },
    { name: 'Software License', path: '/license', icon: ShieldCheck, category: 'Settings', desc: 'Manage 10-day trial status and activate license key' },
    { name: 'Support & Help Desk', path: '/support', icon: HelpCircle, category: 'Support', desc: 'Get assistance and user manual instructions' },
  ];

  const searchableActions = [
    {
      name: 'Add New Customer',
      icon: PlusCircle,
      desc: 'Quickly register a new farmer/client profile',
      action: () => {
        setShowSearchModal(false);
        router.push('/customers');
      }
    },
    {
      name: 'Record Milk Collection',
      icon: Milk,
      desc: 'Bulk or individual morning/evening milk entry',
      action: () => {
        setShowSearchModal(false);
        router.push('/milk');
      }
    },
    {
      name: 'Receive Customer Payment',
      icon: CreditCard,
      desc: 'Record cash, online or cheque payment voucher',
      action: () => {
        setShowSearchModal(false);
        router.push('/payments');
      }
    },
    {
      name: 'Generate Customer Invoice',
      icon: FileSpreadsheet,
      desc: 'Create billing statements for current period',
      action: () => {
        setShowSearchModal(false);
        router.push('/invoices');
      }
    },
    {
      name: 'Switch Theme (Dark / Light)',
      icon: isDark ? Sun : Moon,
      desc: isDark ? 'Switch to clean light mode' : 'Switch to eye-friendly dark mode',
      action: () => {
        toggleDarkMode();
      }
    }
  ];

  const query = searchQuery.trim().toLowerCase();

  const filteredCustomers = query
    ? globalCustomers.filter((c) =>
        c.name?.toLowerCase().includes(query) ||
        c.customerId?.toLowerCase().includes(query) ||
        c.mobile?.includes(query) ||
        c.address?.toLowerCase().includes(query)
      )
    : globalCustomers.slice(0, 6);

  const filteredPages = query
    ? searchablePages.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.desc.toLowerCase().includes(query)
      )
    : searchablePages.slice(0, 4);

  const filteredActions = query
    ? searchableActions.filter((a) =>
        a.name.toLowerCase().includes(query) ||
        a.desc.toLowerCase().includes(query)
      )
    : searchableActions;

  const totalResults = (searchCategory === 'all' || searchCategory === 'customers' ? filteredCustomers.length : 0) +
                       (searchCategory === 'all' || searchCategory === 'pages' ? filteredPages.length : 0) +
                       (searchCategory === 'all' || searchCategory === 'actions' ? filteredActions.length : 0);

  const navigationGroups = [
    {
      title: 'MAIN',
      items: [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Quick Add', path: '#', icon: PlusCircle, badge: 'New' }
      ]
    },
    {
      title: 'CUSTOMERS',
      items: [
        { name: 'Customers', path: '/customers', icon: Users },
        { name: 'Customer Ledger', path: '/ledger', icon: BookOpen }
      ]
    },
    {
      title: 'MILK OPERATIONS',
      items: [
        { name: 'Milk Entry', path: '/milk', icon: Milk },
        { name: 'Bulk Entry', path: '/milk', icon: Layers },
        { name: 'Milk History', path: '/milk', icon: History }
      ]
    },
    {
      title: 'FINANCE',
      items: [
        { name: 'Sales & Feed Billing', path: '/sales', icon: ShoppingBag },
        { name: 'Payments', path: '/payments', icon: CreditCard },
        { name: 'Invoices', path: '/invoices', icon: FileSpreadsheet },
        { name: 'Receipts', path: '/receipts', icon: FileText },
        { name: 'Expenses', path: '/expenses', icon: TrendingUp }
      ]
    },
    {
      title: 'REPORTS & ANALYTICS',
      items: [
        { name: 'Reports', path: '/reports', icon: BarChart3 },
        { name: 'Analytics', path: '/reports', icon: PieChart },
        { name: 'Profit & Loss', path: '/reports', icon: TrendingUp }
      ]
    },
    {
      title: 'CRM & TOOLS',
      items: [
        { name: 'WhatsApp', path: '/customers', icon: MessageSquare },
        { name: 'Reminders', path: '/', icon: Bell },
        { name: 'Todo & Notes', path: '/', icon: ListTodo }
      ]
    },
    {
      title: 'SETTINGS',
      items: [
        { name: 'Business Settings', path: '/settings', icon: Building2 },
        { 
          name: 'Software License', 
          path: '/license', 
          icon: ShieldCheck, 
          badge: licenseStatus ? (licenseStatus.isExpired ? 'Expired' : licenseStatus.isTrial ? `${licenseStatus.daysRemaining}d` : 'Active') : '10d' 
        },
        { name: 'Users & Roles', path: '/settings', icon: Users },
        { name: 'App Settings', path: '/settings', icon: Settings },
        { name: 'Support & Help', path: '/support', icon: HelpCircle }
      ]
    }
  ];

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  const getPageTitle = () => {
    if (pathname === '/') return 'Dashboard';
    const path = pathname.substring(1);
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 font-sans pb-16 md:pb-0">
      {/* Sidebar for Desktop */}
      <aside className={`hidden md:flex flex-col ${isCollapsed ? 'w-20' : 'w-64'} bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 flex-shrink-0 z-20 print:hidden transition-all duration-300`}>
        <div className="h-20 flex items-center justify-between px-4 border-b border-zinc-150 dark:border-zinc-800/80">
          {!isCollapsed ? (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-zinc-200 dark:border-zinc-800 p-0.5 flex-shrink-0">
                <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[13px] font-black tracking-tight text-zinc-850 dark:text-white leading-tight truncate">ANUPRIYA</h2>
                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-extrabold tracking-wider leading-none mt-0.5 uppercase truncate">SABAR DIARY</p>
                <p className="text-[8px] text-zinc-450 dark:text-zinc-500 tracking-wide mt-0.5 truncate">Panshuahar Kendra</p>
              </div>
            </div>
          ) : (
            <div className="w-full flex justify-center">
              <button 
                onClick={handleToggleCollapse}
                className="w-11 h-11 rounded-full overflow-hidden bg-white hover:bg-zinc-100 dark:bg-zinc-800 shadow-sm flex items-center justify-center border border-zinc-200 dark:border-zinc-850 p-0.5 relative group"
                title="Expand Sidebar"
              >
                <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover rounded-full group-hover:opacity-40" />
                <ChevronRight className="w-5 h-5 absolute opacity-0 group-hover:opacity-100 text-blue-600 transition-opacity" />
              </button>
            </div>
          )}
          
          {!isCollapsed && (
            <button 
              onClick={handleToggleCollapse}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-650 hidden lg:block"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 scrollbar-hide">
          {navigationGroups.map((group, idx) => (
            <div key={idx} className={isCollapsed ? 'flex flex-col items-center' : ''}>
              {!isCollapsed ? (
                <h3 className="px-3 text-[10px] font-black text-zinc-400 dark:text-zinc-500 mb-2 uppercase tracking-widest">
                  {group.title}
                </h3>
              ) : (
                <div className="h-4 border-b border-zinc-100 dark:border-zinc-800/40 w-8 mb-4"></div>
              )}
              <nav className="space-y-0.5 w-full">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path;
                  return (
                    <Link 
                      key={item.name}
                      href={item.path}
                      title={isCollapsed ? item.name : undefined}
                      className={`group flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'} rounded-lg text-[13px] font-semibold transition-all duration-200 ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-905 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-zinc-500 dark:text-zinc-450 group-hover:text-zinc-900 dark:group-hover:text-white'}`} />
                        {!isCollapsed && item.name}
                      </div>
                      {!isCollapsed && item.badge && (
                        <span className="bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-95">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-150 dark:border-zinc-800">
          {!isCollapsed ? (
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm relative">
                  AK
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900"></span>
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-800 dark:text-white leading-none">Anurudh Kumar</p>
                  <p className="text-xs text-zinc-450 dark:text-zinc-500 mt-1">Owner</p>
                </div>
              </div>
              <button onClick={handleLogout} className="p-2 text-zinc-500 hover:text-red-650 hover:bg-red-55 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-955/20 transition-colors rounded-md" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm relative" title="Anurudh Kumar (Owner)">
                AK
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900"></span>
              </div>
              <button onClick={handleLogout} className="p-2 text-zinc-500 hover:text-red-650 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-950/20 transition-colors rounded-md" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white/90 backdrop-blur-md dark:bg-zinc-900/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-3 sm:px-6 lg:px-8 z-10 sticky top-0 print:hidden">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <button onClick={() => setIsOpen(true)} className="md:hidden p-2 -ml-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex-shrink-0">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex flex-col text-left">
              <h1 className="text-lg font-bold text-zinc-900 dark:text-white leading-none">{getPageTitle()}</h1>
              <div className="flex items-center text-xs text-zinc-500 mt-1">
                <span className="hover:text-blue-600 cursor-pointer">Home</span>
                <ChevronRight className="w-3 h-3 mx-1" />
                <span className="text-zinc-900 dark:text-zinc-300 font-medium">{getPageTitle()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Search (Mobile Button) - Visible on small/mobile screens */}
            <button
              type="button"
              onClick={() => setShowSearchModal(true)}
              className="md:hidden p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors flex items-center justify-center relative"
              title="Quick Search (Ctrl+K)"
              aria-label="Search"
            >
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </button>

            {/* Search (Desktop Bar) */}
            <button
              type="button"
              onClick={() => setShowSearchModal(true)}
              className="relative hidden md:flex items-center w-56 lg:w-72 bg-zinc-50 dark:bg-zinc-800/90 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-blue-500 rounded-xl pl-9 pr-2.5 py-1.5 transition-all text-xs text-zinc-400 group shadow-sm text-left"
            >
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-hover:text-blue-500 transition-colors" />
              <span className="truncate text-zinc-500 dark:text-zinc-400">Search customer, invoice, milk...</span>
              <kbd className="ml-auto pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-1.5 font-mono text-[9px] font-semibold text-zinc-400">
                Ctrl K
              </kbd>
            </button>

            {/* License Status Badge */}
            {licenseStatus && (
              <Link
                href="/license"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition shadow-xs select-none ${
                  licenseStatus.isExpired
                    ? 'bg-red-600 text-white animate-pulse'
                    : licenseStatus.isTrial
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                }`}
                title={`License: ${licenseStatus.planType} - ${licenseStatus.daysRemaining} days remaining`}
              >
                {licenseStatus.isExpired ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : licenseStatus.isTrial ? (
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                )}
                <span className="text-[11px] font-bold">
                  {licenseStatus.isExpired
                    ? 'Expired'
                    : licenseStatus.isTrial
                      ? `${licenseStatus.daysRemaining}d Trial`
                      : `${licenseStatus.planType}`}
                </span>
              </Link>
            )}

            {/* Calendar/Date Badge */}
            <div className="hidden lg:flex items-center gap-2 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-lg px-3 py-1 text-zinc-750 dark:text-zinc-300">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <div className="text-left">
                <p className="text-[10px] font-bold leading-none">{datePart}</p>
                <p className="text-[8px] text-zinc-400 leading-none mt-0.5">{dayPart}</p>
              </div>
            </div>

            {/* Fullscreen Toggle */}
            <button 
              onClick={toggleFullscreen}
              className="p-1.5 sm:p-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            {/* Theme Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-1.5 sm:p-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Bell */}
            <button className="relative p-1.5 sm:p-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-red-600 text-white text-[8px] font-black flex items-center justify-center rounded-full">
                3
              </span>
            </button>

            {/* Profile Info */}
            <div className="flex items-center gap-2 border-l border-zinc-200 dark:border-zinc-800 pl-2 sm:pl-3">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-sm border border-zinc-200 dark:border-zinc-700">
                AK
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-[11px] font-bold text-zinc-900 dark:text-white leading-none">Anurudh Kumar</span>
                <span className="text-[9px] text-zinc-400 leading-none mt-1">Owner</span>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Drawer Overlay */}
        {isOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden bg-zinc-900/60 backdrop-blur-sm" onClick={() => setIsOpen(false)}>
            <div className="w-72 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 h-full flex flex-col shadow-2xl animate-slide-in-left" onClick={(e) => e.stopPropagation()}>
              <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-150 dark:border-zinc-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-zinc-200 dark:border-zinc-800 p-0.5">
                    <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
                  </div>
                  <div className="text-left">
                    <h2 className="text-sm font-bold tracking-tight text-zinc-850 dark:text-white leading-tight font-heading">ANUPRIYA</h2>
                    <p className="text-[10px] text-blue-605 dark:text-blue-400 font-extrabold tracking-wider leading-none mt-0.5 uppercase">SABAR DIARY</p>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 -mr-2 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
                {navigationGroups.map((group, idx) => (
                  <div key={idx}>
                    <h3 className="px-3 text-[10px] font-black text-zinc-400 dark:text-zinc-500 mb-2 uppercase tracking-widest text-left">
                      {group.title}
                    </h3>
                    <nav className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.path;
                        return (
                          <Link 
                            key={item.name}
                            href={item.path}
                            onClick={() => setIsOpen(false)}
                            className={`group flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 ${
                              isActive 
                                ? 'bg-blue-600 text-white' 
                                : 'text-zinc-650 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-500 dark:text-zinc-450 group-hover:text-zinc-900 dark:group-hover:text-white'}`} />
                              {item.name}
                            </div>
                            {item.badge && (
                              <span className="bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-95">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </nav>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-red-650 dark:text-red-400 bg-red-50 dark:bg-red-955/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main page content container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8 overflow-y-auto print:p-0 print:overflow-visible">
          {/* Expiry Warning Notice Banner */}
          {licenseStatus?.warningNotice && !licenseStatus?.isExpired && (
            <div className="mb-6 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs print:hidden">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>{licenseStatus.warningNotice}</span>
              </div>
              <Link href="/license" className="underline font-bold hover:text-amber-950 dark:hover:text-white whitespace-nowrap">
                Renew / Enter License Key →
              </Link>
            </div>
          )}

          {/* License Expired Lockout Modal (Blocks usage if expired except on /license page) */}
          {licenseStatus?.isExpired && pathname !== '/license' && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-md p-4 print:hidden">
              <div className="bg-white dark:bg-zinc-900 border-2 border-red-500/40 rounded-2xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl animate-scale-up">
                <div className="w-14 h-14 bg-red-500/10 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-white font-heading">
                  Software License Expired
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Your 10-day trial or subscription for <strong>{licenseStatus.clientName}</strong> has expired. Please enter a valid license key or contact developer to continue using the ERP software.
                </p>
                <div className="pt-2 flex flex-col gap-2.5">
                  <Link
                    href="/license"
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-xs"
                  >
                    <Key className="w-4 h-4" /> Enter License Key
                  </Link>
                  <a
                    href={`https://wa.me/917301232069?text=${encodeURIComponent(`Namaskar, mera Dairy ERP license expire ho gaya hai. Client: ${licenseStatus.clientName}, Machine: ${licenseStatus.instanceId}. Mujhe renewal key chahiye.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-xs"
                  >
                    <MessageSquare className="w-4 h-4" /> Contact Developer (+91 7301232069)
                  </a>
                </div>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div 
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800/80 z-40 px-2 flex items-center justify-around select-none print:hidden shadow-[0_-4px_12px_-4px_rgba(0,0,0,0.08)]"
        style={{ paddingBottom: 'calc(0.25rem + env(safe-area-inset-bottom))' }}
      >
        <Link href="/" className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${pathname === '/' ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <LayoutDashboard className="w-5 h-5" />
          <span>Dashboard</span>
        </Link>
        <Link href="/customers" className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${pathname === '/customers' ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <Users className="w-5 h-5" />
          <span>Customers</span>
        </Link>
        <Link href="/milk" className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${pathname === '/milk' ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <Milk className="w-5 h-5" />
          <span>Milk</span>
        </Link>
        <Link href="/payments" className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${pathname === '/payments' ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <CreditCard className="w-5 h-5" />
          <span>Payments</span>
        </Link>
        <button 
          onClick={() => setShowMoreSheet(true)} 
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${showMoreSheet ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400'}`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>More</span>
        </button>
      </div>

      {/* Mobile More Modules Sheet */}
      {showMoreSheet && (
        <div className="fixed inset-0 z-50 md:hidden flex items-end justify-center bg-zinc-900/60 backdrop-blur-sm print:hidden" onClick={() => setShowMoreSheet(false)}>
          <div 
            className="w-full bg-white dark:bg-zinc-900 rounded-t-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-5 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
          >
            <div className="flex justify-between items-center border-b border-zinc-150 dark:border-zinc-800/80 pb-3">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-white">More Modules</h3>
              <button onClick={() => setShowMoreSheet(false)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Link href="/sales" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-teal-500/10 rounded-lg flex items-center justify-center text-teal-600 mb-2">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Sales & POS</span>
              </Link>
              <Link href="/invoices" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center text-purple-600 mb-2">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Invoices</span>
              </Link>
              <Link href="/ledger" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-600 mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Ledger</span>
              </Link>
              <Link href="/expenses" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-red-500/10 rounded-lg flex items-center justify-center text-red-500 mb-2">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Expenses</span>
              </Link>
              <Link href="/reports" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-600 mb-2">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Reports</span>
              </Link>
              <Link href="/license" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300 relative group">
                <div className="w-9 h-9 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600 mb-1">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">License</span>
                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400">
                  {licenseStatus?.isExpired ? 'Expired' : `${licenseStatus?.daysRemaining ?? 10}d Trial`}
                </span>
              </Link>
              <Link href="/settings" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-zinc-550/10 rounded-lg flex items-center justify-center text-zinc-600 mb-2">
                  <Settings className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Settings</span>
              </Link>
              <Link href="/support" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300 col-span-2">
                <div className="w-9 h-9 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-600 mb-2">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Support & Help</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Global Universal Search / Command Palette Modal */}
      {showSearchModal && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center pt-4 sm:pt-16 px-3 sm:px-4 bg-zinc-950/70 backdrop-blur-sm print:hidden"
          onClick={() => setShowSearchModal(false)}
        >
          <div 
            className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Header */}
            <div className="flex items-center px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 gap-3 bg-zinc-50/50 dark:bg-zinc-900/50">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer name, ID, phone, ledger, milk, bills..."
                className="w-full bg-transparent text-sm sm:text-base font-medium text-zinc-900 dark:text-white placeholder-zinc-400 outline-none"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => setShowSearchModal(false)}
                className="p-1 sm:px-2 sm:py-0.5 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-1 font-mono"
              >
                <X className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">ESC</span>
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 px-4 py-2 bg-zinc-50 dark:bg-zinc-900/80 border-b border-zinc-100 dark:border-zinc-800/80 overflow-x-auto scrollbar-hide text-xs">
              <button
                onClick={() => setSearchCategory('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex-shrink-0 ${
                  searchCategory === 'all' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSearchCategory('customers')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 flex-shrink-0 ${
                  searchCategory === 'customers' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" /> Customers ({filteredCustomers.length})
              </button>
              <button
                onClick={() => setSearchCategory('pages')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 flex-shrink-0 ${
                  searchCategory === 'pages' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Pages ({filteredPages.length})
              </button>
              <button
                onClick={() => setSearchCategory('actions')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 flex-shrink-0 ${
                  searchCategory === 'actions' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Actions ({filteredActions.length})
              </button>
            </div>

            {/* Results Scrollable Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4 max-h-[60vh]">
              {isLoadingCustomers && (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-400">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <p className="text-xs">Loading live customer database...</p>
                </div>
              )}

              {/* No results state */}
              {!isLoadingCustomers && totalResults === 0 && (
                <div className="py-10 text-center text-zinc-400 dark:text-zinc-500 space-y-2">
                  <Search className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-700" />
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No results found for &quot;{searchQuery}&quot;</p>
                  <p className="text-xs">Try searching by customer name, mobile number, ID, or module keyword.</p>
                </div>
              )}

              {/* 1. CUSTOMERS SECTION */}
              {!isLoadingCustomers && (searchCategory === 'all' || searchCategory === 'customers') && filteredCustomers.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    <span>Customers ({filteredCustomers.length})</span>
                    {!query && <span className="text-[9px] lowercase font-normal">Recent / Suggested</span>}
                  </div>
                  <div className="space-y-1">
                    {filteredCustomers.map((c) => (
                      <div
                        key={c._id}
                        onClick={() => {
                          setShowSearchModal(false);
                          router.push(`/ledger?customerId=${c._id}`);
                        }}
                        className="group flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/80 dark:hover:bg-zinc-800/80 border border-transparent hover:border-blue-200 dark:hover:border-zinc-700 transition-all cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
                            {c.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{c.name}</p>
                              <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded flex-shrink-0">
                                {c.customerId}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 truncate mt-0.5">
                              {c.mobile} {c.address ? `• ${c.address}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                          <div className="text-right hidden sm:block">
                            <p className={`text-xs font-bold ${c.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                              ₹{c.outstandingBalance?.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[9px] text-zinc-400">balance</p>
                          </div>
                          <a
                            href={generateWhatsAppLink(c.mobile, c.name, c.outstandingBalance)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-green-50 hover:bg-green-100 dark:bg-green-950/30 text-green-600 dark:text-green-400 transition"
                            title="Send WhatsApp Reminder"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => {
                              setShowSearchModal(false);
                              router.push(`/milk?customerId=${c._id}&tab=individual`);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1 shadow-xs"
                            title="Record Milk Entry for this customer"
                          >
                            <Milk className="w-3.5 h-3.5" />
                            <span>Milk Entry</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowSearchModal(false);
                              router.push(`/ledger?customerId=${c._id}`);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                          >
                            Ledger
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. PAGES / MODULES SECTION */}
              {!isLoadingCustomers && (searchCategory === 'all' || searchCategory === 'pages') && filteredPages.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    <span>Pages & Modules ({filteredPages.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {filteredPages.map((page) => {
                      const Icon = page.icon;
                      return (
                        <div
                          key={page.name}
                          onClick={() => {
                            setShowSearchModal(false);
                            router.push(page.path);
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{page.name}</p>
                              <p className="text-[10px] text-zinc-400 truncate">{page.category}</p>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. QUICK ACTIONS SECTION */}
              {!isLoadingCustomers && (searchCategory === 'all' || searchCategory === 'actions') && filteredActions.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    <span>Quick Actions ({filteredActions.length})</span>
                  </div>
                  <div className="space-y-1">
                    {filteredActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <div
                          key={action.name}
                          onClick={action.action}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-zinc-800 border border-transparent hover:border-blue-200 dark:hover:border-zinc-700 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{action.name}</p>
                              <p className="text-[10px] text-zinc-400 truncate">{action.desc}</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 group-hover:underline flex-shrink-0">
                            Open →
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Bar */}
            <div className="px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/90 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
              <div className="flex items-center gap-2">
                <span>Tip: Press <kbd className="font-mono bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded text-[9px] text-zinc-600 dark:text-zinc-300">Ctrl+K</kbd> anywhere</span>
              </div>
              <button 
                onClick={() => setShowSearchModal(false)}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
