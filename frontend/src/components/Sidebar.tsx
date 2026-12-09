'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { warmApi } from '@/lib/api';
import { usePathname, useRouter } from 'next/navigation';
import {
  SquaresFour,
  Receipt,
  ChartBar,
  ArrowsLeftRight,
  User,
  UsersThree,
  FileText,
  ArrowsClockwise,
  Gear,
  SignOut,
  List,
  X,
} from '@phosphor-icons/react';
import { useAppStore } from '@/store/appStore';
import { translations } from '@/lib/i18n';

interface SidebarProps {
  onOpenVoiceModal?: () => void;
  onOpenReceiptModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, locale, logout } = useAppStore();
  const t = translations[locale];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => { setCollapsed(localStorage.getItem('khoroch_sidebar') === '1'); }, []);
  useEffect(() => { if (user) warmApi(); }, [user?.id]);
  const toggle = () => setCollapsed((c) => { localStorage.setItem('khoroch_sidebar', c ? '0' : '1'); return !c; });

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { name: t.dashboard, href: '/dashboard', icon: SquaresFour },
    { name: t.expenses, href: '/expenses', icon: Receipt },
    { name: t.bills || 'Bills', href: '/bills', icon: FileText },
    { name: t.subscriptions || 'Subscriptions', href: '/subscriptions', icon: ArrowsClockwise },
    { name: t.lendBorrow || 'Lend / Borrow', href: '/loans', icon: ArrowsLeftRight },
    { name: t.analytics, href: '/analytics', icon: ChartBar },
    { name: t.profile || 'Profile', href: '/profile', icon: User },
    ...(user?.role === 'admin' ? [{ name: t.admin, href: '/admin', icon: UsersThree }] : []),
    { name: t.settings || 'Settings', href: '/settings', icon: Gear },
  ];

  return (
    <>
      {/* ─── Desktop sidebar: compact, collapsible to an icon rail ─── */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen py-4 px-2.5 gap-1 transition-[width] duration-200 ${collapsed ? 'w-[68px]' : 'w-52'}`}
        style={{ backgroundColor: '#143627' }}
      >
        <div className={`flex mb-6 ${collapsed ? 'flex-col items-center gap-3' : 'items-center justify-between pl-1'}`}>
          <Link href="/dashboard" aria-label="খরচ" className="block" style={collapsed ? undefined : { paddingLeft: 4 }}>
            {/* collapsed: the coin alone, expanded: coin + wordmark */}
            <img src={collapsed ? "/logo-coin.svg" : "/logo-sidebar.svg"} width={collapsed ? 40 : 95} height={collapsed ? 40 : 52} alt="খরচ" className="w-auto max-w-none" style={{ height: collapsed ? 40 : 52 }} />
          </Link>
          <button
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-2 rounded-xl cursor-pointer"
            style={{ color: 'rgba(241,238,227,0.8)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <List size={20} weight="bold" />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.name : undefined}
                className={`flex items-center gap-3 rounded-xl text-sm font-medium h-10 ${collapsed ? 'justify-center' : 'px-3'}`}
                style={{
                  backgroundColor: isActive ? 'rgba(241,238,227,0.16)' : 'transparent',
                  color: isActive ? '#FFFFFF' : 'rgba(241,238,227,0.72)',
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Icon size={20} weight={isActive ? 'fill' : 'regular'} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          title={collapsed ? (t.logout || 'Sign Out') : undefined}
          className={`flex items-center gap-3 rounded-xl text-sm font-medium h-10 cursor-pointer ${collapsed ? 'justify-center' : 'px-3'}`}
          style={{ color: 'rgba(241,238,227,0.72)' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(248,113,113,0.18)'; e.currentTarget.style.color = '#FCA5A5'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'rgba(241,238,227,0.72)'; }}
        >
          <SignOut size={20} className="shrink-0" />
          {!collapsed && <span>{t.logout || 'Sign Out'}</span>}
        </button>
      </aside>

      {/* ─── Mobile Drawer Overlay & Modal Sidebar ─── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div
            className="relative w-72 max-w-[80vw] h-full flex flex-col p-5 shadow-2xl z-10 transition-transform overflow-y-auto"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRight: '1px solid var(--border-primary)',
            }}
          >
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <img
                src="/logo-smooth-rounded.svg"
                alt="খরচ"
                className="h-14 w-auto object-contain"
              />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
                title="Close menu"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="space-y-1.5 mt-5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-bold transition-all"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-subtle)' : 'transparent',
                      color: isActive ? 'var(--accent-text)' : 'var(--text-primary)',
                    }}
                  >
                    <Icon
                      size={20}
                      weight={isActive ? 'fill' : 'bold'}
                      style={{ color: isActive ? 'var(--accent)' : 'var(--text-primary)' }}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}

              {/* Sign Out directly under Settings in Mobile Drawer */}
              <div className="pt-2 mt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor: 'var(--destructive-subtle)',
                    color: 'var(--destructive)',
                  }}
                >
                  <SignOut size={20} weight="bold" />
                  <span>{t.logout || 'Sign Out'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Mobile Bottom Navigation Bar (Fixed for quick 1-thumb access on smartphones) ─── */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t flex items-center justify-around py-2 px-1 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        }}
      >
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 py-1 px-2.5 rounded-xl transition-all"
              style={{
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <Icon size={20} weight={isActive ? 'fill' : 'bold'} />
              <span className="text-[10px] font-extrabold truncate max-w-[65px]">{item.name}</span>
            </Link>
          );
        })}

        {/* More / Menu Drawer Trigger */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-1 px-2.5 rounded-xl text-slate-500 dark:text-zinc-400"
        >
          <List size={20} weight="bold" />
          <span className="text-[10px] font-extrabold">More</span>
        </button>
      </nav>
    </>
  );
};
