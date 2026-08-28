'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';
import { 
  LayoutDashboard, FileText, ArrowDownUp, Users, Building2, 
  FolderTree, LogOut, Menu, X, ChevronDown, Layers, Archive,
  ShieldCheck, UserCheck
} from 'lucide-react';
import { useState } from 'react';

const mainNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
];

const transactionNavigation = [
  { name: 'Daftar Dokumen', href: '/documents', icon: FileText },
  { name: 'Peminjaman Arsip', href: '/borrowings', icon: ArrowDownUp },
];

const adminNavigation = [
  { name: 'Master Divisi', href: '/admin/divisions', icon: Layers },
  { name: 'Master Departemen', href: '/admin/departments', icon: Building2 },
  { name: 'Master Kategori', href: '/admin/categories', icon: FolderTree },
  { name: 'Manajemen Pengguna', href: '/admin/users', icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard' || pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">ADMIN</span>;
      case 'department_head':
        return <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">KEPALA BAGIAN</span>;
      default:
        return <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">STAFF</span>;
    }
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between dark:bg-slate-900/95 dark:border-slate-800">
        <button 
          onClick={() => setMobileOpen(true)}
          className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
          aria-label="Buka Menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/30">
            <Archive className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100 tracking-tight">Sistem Arsip DPDU</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
          onClick={() => setMobileOpen(false)} 
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`fixed lg:sticky top-0 inset-y-0 left-0 z-50 w-64 h-screen bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out dark:bg-slate-900 dark:border-slate-800/80 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo / Header */}
          <div className="flex items-center justify-between h-16 border-b border-slate-200/80 px-4 dark:border-slate-800/80">
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
                <Archive className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-base text-slate-900 dark:text-slate-100 block leading-tight tracking-tight">
                  Arsip DPDU
                </span>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider block">
                  Holding PTPN III (Persero)
                </span>
              </div>
            </Link>
            <div className="flex items-center gap-1">
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
              <button 
                onClick={() => setMobileOpen(false)} 
                className="lg:hidden p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
            {/* Section: Menu Utama */}
            <div>
              <p className="px-3 pb-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Menu Utama
              </p>
              <div className="space-y-1">
                {mainNavigation.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs dark:bg-indigo-950/60 dark:text-indigo-300 dark:border dark:border-indigo-800/50'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <item.icon className={`h-4 w-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Section: Transaksi */}
            <div>
              <p className="px-3 pb-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Transaksi Kearsipan
              </p>
              <div className="space-y-1">
                {transactionNavigation.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs dark:bg-indigo-950/60 dark:text-indigo-300 dark:border dark:border-indigo-800/50'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <item.icon className={`h-4 w-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Section: Master Data (Admin only) */}
            {isAdmin && (
              <div>
                <p className="px-3 pb-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Master Data</span>
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" />
                </p>
                <div className="space-y-1">
                  {adminNavigation.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          active
                            ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs dark:bg-indigo-950/60 dark:text-indigo-300 dark:border dark:border-indigo-800/50'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                        }`}
                      >
                        <item.icon className={`h-4 w-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* User profile & Logout footer */}
          <div className="border-t border-slate-200/80 p-3 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/50">
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-full flex items-center gap-2.5 p-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition"
              >
                <div className="h-9 w-9 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-xs">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs truncate">
                    {user?.name || 'Pengguna'}
                  </p>
                  <div className="mt-0.5">{getRoleBadge(user?.role)}</div>
                </div>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 p-1.5 bg-white border border-slate-200 rounded-xl shadow-xl dark:bg-slate-800 dark:border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/60 mb-1">
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Email Akun</p>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar dari Sistem
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
