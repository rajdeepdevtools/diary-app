// cspell:ignore Anupriya ANUPRIYA SABAR Panshuahar Anurudh
import React, { useState } from 'react';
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
  PieChart
} from 'lucide-react';
import { logout } from '../services/auth.service';

interface NavigationProps {
  children: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navigationGroups = [
    {
      title: 'MAIN',
      items: [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard }
      ]
    },
    {
      title: 'BUSINESS',
      items: [
        { name: 'Customers', path: '/customers', icon: Users },
        { name: 'Milk Collection', path: '/milk', icon: Milk },
        { name: 'Payments', path: '/payments', icon: CreditCard },
        { name: 'Customer Ledger', path: '/ledger', icon: BookOpen }
      ]
    },
    {
      title: 'FINANCE',
      items: [
        { name: 'Invoices', path: '/invoices', icon: FileSpreadsheet },
        { name: 'Expenses', path: '/expenses', icon: TrendingUp }
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { name: 'Reports', path: '/reports', icon: BarChart3 },
        { name: 'Analytics', path: '/analytics', icon: PieChart }
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { name: 'Settings', path: '/settings', icon: Settings }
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

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-gradient-to-b from-[#0B1528] to-[#122240] border-r border-zinc-800 text-white flex-shrink-0 z-20">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-white/20 p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h2 className="text-[13px] font-bold tracking-tight text-white leading-tight">ANUPRIYA</h2>
              <p className="text-[10px] text-blue-400 font-extrabold tracking-wider leading-none mt-0.5">SABAR DIARY</p>
              <p className="text-[8px] text-zinc-400 tracking-wide mt-0.5">Panshuahar Kendra</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 scrollbar-hide">
          {navigationGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-3 text-[10px] font-extrabold text-blue-300/30 mb-2 uppercase tracking-widest">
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
                      className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                          : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4.5 h-4.5 transition-colors ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`} />
                        {item.name}
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm relative">
                AK
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#122240]"></span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white leading-none">Anurudh Kumar</p>
                <p className="text-xs text-zinc-400 mt-1">Owner</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-zinc-400 hover:text-red-400 transition-colors rounded-md hover:bg-red-500/10" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 sticky top-0">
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

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="relative hidden md:block w-64 lg:w-96">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search customers, invoices..." 
                className="w-full bg-zinc-100 dark:bg-zinc-800 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 rounded-full pl-10 pr-4 py-2 text-sm transition-all outline-none"
              />
            </div>
            
            <button className="relative p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-zinc-900"></span>
            </button>
            
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-sm md:hidden">
              AK
            </div>
          </div>
        </header>

        {/* Mobile Drawer Overlay */}
        {isOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden bg-zinc-900/60 backdrop-blur-sm" onClick={() => setIsOpen(false)}>
            <div className="w-72 bg-gradient-to-b from-[#0B1528] to-[#122240] text-white h-full flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-white shadow-sm flex items-center justify-center border border-white/20 p-0.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-full h-full object-cover rounded-full" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold tracking-tight text-white leading-tight font-heading">ANUPRIYA</h2>
                    <p className="text-[10px] text-blue-400 font-extrabold tracking-wider leading-none mt-0.5">SABAR DIARY</p>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 -mr-2 text-zinc-400 hover:bg-white/5 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
                {navigationGroups.map((group, idx) => (
                  <div key={idx}>
                    <h3 className="px-3 text-[10px] font-extrabold text-blue-300/30 mb-2 uppercase tracking-widest">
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
                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                              isActive 
                                ? 'bg-blue-600 text-white' 
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`} />
                            {item.name}
                          </Link>
                        );
                      })}
                    </nav>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-white/10">
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 bg-red-950/20 hover:bg-red-900/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main page content container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
