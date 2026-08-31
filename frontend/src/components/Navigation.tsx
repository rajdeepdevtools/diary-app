// cspell:ignore Anupriya ANUPRIYA SABAR Panshuahar Anurudh
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  HelpCircle
} from 'lucide-react';
import { logout } from '../services/auth.service';

interface NavigationProps {
  children: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [datePart, setDatePart] = useState('');
  const [dayPart, setDayPart] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
    } else {
      setIsAuthenticated(true);
    }

    setIsDark(document.documentElement.classList.contains('dark'));
    const today = new Date();
    setDatePart(today.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
    setDayPart(today.toLocaleDateString('en-GB', { weekday: 'long' }));
  }, []);

  const toggleDarkMode = () => {
    const dark = document.documentElement.classList.toggle('dark');
    setIsDark(dark);
  };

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
        { name: 'Payments', path: '/payments', icon: CreditCard },
        { name: 'Invoices', path: '/invoices', icon: FileSpreadsheet },
        { name: 'Receipts', path: '/payments', icon: FileText },
        { name: 'Expenses', path: '/expenses', icon: TrendingUp },
        { name: 'Sales', path: '/invoices', icon: TrendingUp }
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
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 flex-shrink-0 z-20 print:hidden">
        <div className="h-20 flex items-center px-6 border-b border-zinc-150 dark:border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-zinc-200 dark:border-zinc-800 p-0.5">
              <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h2 className="text-[13px] font-black tracking-tight text-zinc-850 dark:text-white leading-tight">ANUPRIYA</h2>
              <p className="text-[10px] text-blue-605 dark:text-blue-400 font-extrabold tracking-wider leading-none mt-0.5 uppercase">SABAR DIARY</p>
              <p className="text-[8px] text-zinc-450 dark:text-zinc-500 tracking-wide mt-0.5">Panshuahar Kendra</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 scrollbar-hide">
          {navigationGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-3 text-[10px] font-black text-zinc-400 dark:text-zinc-500 mb-2 uppercase tracking-widest">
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
                      className={`group flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-zinc-500 dark:text-zinc-450 group-hover:text-zinc-900 dark:group-hover:text-white'}`} />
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

        <div className="p-4 border-t border-zinc-150 dark:border-zinc-800">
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
            <button onClick={handleLogout} className="p-2 text-zinc-500 hover:text-red-650 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-950/20 transition-colors rounded-md" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white/90 backdrop-blur-md dark:bg-zinc-900/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 sticky top-0 print:hidden">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setIsOpen(true)} className="md:hidden p-2 -ml-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex flex-col">
              <h1 className="text-lg font-bold text-zinc-900 dark:text-white leading-none">{getPageTitle()}</h1>
              <div className="flex items-center text-xs text-zinc-500 mt-1">
                <span className="hover:text-blue-600 cursor-pointer">Home</span>
                <ChevronRight className="w-3 h-3 mx-1" />
                <span className="text-zinc-900 dark:text-zinc-300 font-medium">{getPageTitle()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search (Desktop) */}
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search customer, invoice, payment..." 
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 rounded-lg pl-10 pr-12 py-1.5 text-xs transition-all outline-none text-zinc-850 dark:text-zinc-150"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-zinc-450 bg-zinc-100 dark:bg-zinc-700 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-650">Ctrl + K</span>
            </div>

            {/* Calendar/Date Badge */}
            <div className="hidden lg:flex items-center gap-2 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-lg px-3 py-1 text-zinc-750 dark:text-zinc-300">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <div className="text-left">
                <p className="text-[10px] font-bold leading-none">{datePart}</p>
                <p className="text-[8px] text-zinc-400 leading-none mt-0.5">{dayPart}</p>
              </div>
            </div>

            {/* Theme Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-1.5 text-zinc-500 dark:text-zinc-450 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Bell */}
            <button className="relative p-1.5 text-zinc-500 dark:text-zinc-450 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-red-600 text-white text-[8px] font-black flex items-center justify-center rounded-full">
                3
              </span>
            </button>

            {/* WhatsApp button */}
            <button className="p-1.5 text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
              <svg className="w-4 h-4 fill-emerald-500" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
              </svg>
            </button>

            {/* Profile Info */}
            <div className="flex items-center gap-2 border-l border-zinc-200 dark:border-zinc-850 pl-3">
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
            <div className="w-72 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 h-full flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="h-20 flex items-center justify-between px-6 border-b border-zinc-150 dark:border-zinc-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-zinc-200 dark:border-zinc-800 p-0.5">
                    <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
                  </div>
                  <div>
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
                    <h3 className="px-3 text-[10px] font-black text-zinc-400 dark:text-zinc-500 mb-2 uppercase tracking-widest">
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
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-red-650 dark:text-red-400 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main page content container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto print:p-0 print:overflow-visible">
          {children}
        </main>
      </div>
    </div>
  );
};

