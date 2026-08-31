// cspell:ignore Anupriya ANUPRIYA SABAR Panshuahar Anurudh glassmorphism fullscreenchange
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
  LayoutGrid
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
  
  // Responsive sidebar states
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMoreSheet, setShowMoreSheet] = useState(false);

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
        <header className="h-16 bg-white/90 backdrop-blur-md dark:bg-zinc-900/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 sticky top-0 print:hidden">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setIsOpen(true)} className="md:hidden p-2 -ml-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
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

            {/* Fullscreen Toggle */}
            <button 
              onClick={toggleFullscreen}
              className="p-1.5 text-zinc-500 dark:text-zinc-455 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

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

            <div className="grid grid-cols-3 gap-4">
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
              <Link href="/reports" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-orange-500/10 rounded-lg flex items-center justify-center text-orange-600 mb-2">
                  <PieChart className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Analytics</span>
              </Link>
              <Link href="/settings" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300">
                <div className="w-9 h-9 bg-zinc-550/10 rounded-lg flex items-center justify-center text-zinc-600 mb-2">
                  <Settings className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Settings</span>
              </Link>
              <Link href="/support" onClick={() => setShowMoreSheet(false)} className="flex flex-col items-center text-center p-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/60 hover:border-zinc-300 col-span-3">
                <div className="w-9 h-9 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600 mb-2">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">Support & Help Desk</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
