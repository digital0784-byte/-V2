import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, LanguageCode } from '../types';
import {
  Bell,
  ShoppingCart,
  Globe,
  UserCheck,
  ShieldAlert,
  Building2,
  Menu,
  Check,
  Sparkles,
  Sliders,
  Lock,
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenCart: () => void;
}

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'SUPER_ADMIN', label: 'Super Admin (Platform)' },
  { value: 'COMPANY_ADMIN', label: 'Company Admin' },
  { value: 'MANUFACTURER', label: 'Manufacturer' },
  { value: 'IMPORTER', label: 'Importer' },
  { value: 'DISTRIBUTOR', label: 'Distributor' },
  { value: 'WHOLESALER', label: 'Wholesaler' },
  { value: 'RETAILER', label: 'Retailer' },
  { value: 'SALES_MANAGER', label: 'Sales Manager' },
  { value: 'WAREHOUSE_MANAGER', label: 'Warehouse Manager' },
  { value: 'SALES_REP', label: 'Sales Representative' },
  { value: 'DRIVER', label: 'Delivery Driver' },
  { value: 'CUSTOMER', label: 'Marketplace Customer' },
  { value: 'FINANCE_MANAGER', label: 'Finance Manager / Accountant' },
  { value: 'WAREHOUSE_EMPLOYEE', label: 'Warehouse Employee' },
  { value: 'HR_MANAGER', label: 'HR Manager' },
];

const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'am', label: 'Amharic', native: 'አማርኛ' },
  { code: 'om', label: 'Afaan Oromo', native: 'Afaan Oromoo' },
  { code: 'ti', label: 'Tigrinya', native: 'ትግርኛ' },
  { code: 'so', label: 'Somali', native: 'Soomaali' },
];

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, onOpenCart }) => {
  const {
    currentUser,
    activeRole,
    switchRole,
    language,
    setLanguage,
    currentCompany,
    supplierProfiles,
    notifications,
    markNotificationRead,
    notificationPreferences,
    updateNotificationPreferences,
    cart,
    t,
    setCurrentView,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showPrefsPanel, setShowPrefsPanel] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const effectiveRole = currentUser?.role || activeRole;

  return (
    <header className="sticky top-0 z-30 bg-stone-900 text-stone-100 border-b border-stone-800 shadow-md">
      <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand & Mobile Sidebar Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-inner shadow-emerald-300/20 font-black text-white text-lg tracking-tighter">
              N
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-white text-base">NUR</span>
                <span className="text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Intelligence
                </span>
              </div>
              <p className="text-[11px] text-stone-400 hidden sm:block leading-none">
                {t('app.tagline')}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Multi-Tenant Company Context & Role Simulator */}
        <div className="hidden xl:flex items-center gap-2 bg-stone-950/80 px-3 py-1.5 rounded-xl border border-stone-800">
          <div className="flex items-center gap-1.5 text-xs text-stone-400 pr-2 border-r border-stone-800">
            <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-medium text-stone-300">Tenant:</span>
            <select
              value={currentCompany?.id || 'comp_mfg_01'}
              onChange={(e) => switchRole(effectiveRole, e.target.value)}
              className="bg-stone-900 text-amber-300 font-semibold text-xs rounded px-2 py-1 border border-stone-700 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {supplierProfiles.map((c) => (
                <option key={c.companyId} value={c.companyId}>
                  {c.companyName} ({c.businessType})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-stone-400 pl-1">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-medium text-stone-300">{t('common.role')}:</span>
            <select
              value={effectiveRole}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="bg-stone-900 text-emerald-300 font-semibold text-xs rounded px-2 py-1 border border-stone-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Quick AI Button, Language Switcher, Cart, Notifications, User Profile */}
        <div className="flex items-center gap-2">
          {/* Quick Role Switcher for smaller screens */}
          <div className="xl:hidden">
            <select
              value={effectiveRole}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              aria-label="Switch Role"
              className="bg-stone-800 text-emerald-300 font-semibold text-xs rounded-lg px-2 py-1.5 border border-stone-700 focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* NUR AI Assistant Shortcut */}
          <button
            onClick={() => setCurrentView('ai_assistant')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('nav.ai_assistant')}</span>
          </button>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-medium text-stone-200 border border-stone-700 transition-colors cursor-pointer"
              title={t('common.language')}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="uppercase">{language}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-stone-900 border border-stone-700 shadow-2xl py-1.5 z-50">
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400 border-b border-stone-800">
                  {t('common.language')} (5 Locales)
                </div>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setShowLangMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="font-semibold text-white">{lang.native}</span>
                      <span className="text-stone-400 ml-1.5">({lang.label})</span>
                    </div>
                    {language === lang.code && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Marketplace Cart Button */}
          <button
            onClick={onOpenCart}
            className="relative p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors cursor-pointer"
            title="Marketplace Shopping Cart"
          >
            <ShoppingCart className="w-4 h-4 text-amber-400" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-stone-950 font-bold text-[10px] flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* Notifications & Notification Preferences (Requirements #23 & #24) */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors cursor-pointer"
              title={t('common.notifications')}
            >
              <Bell className="w-4 h-4 text-stone-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-stone-950 font-bold text-[10px] flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-stone-900 border border-stone-700 shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-2.5 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-white">
                      {t('common.notifications')}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                      {unreadCount} unread
                    </span>
                  </div>
                  <button
                    onClick={() => setShowPrefsPanel(!showPrefsPanel)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>{showPrefsPanel ? 'View Alerts' : 'Preferences'}</span>
                  </button>
                </div>

                {showPrefsPanel && notificationPreferences ? (
                  <div className="p-4 space-y-3 text-xs bg-stone-900">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                      <span className="font-bold text-white">Notification Channel & Topic Controls</span>
                      <span className="text-[10px] text-stone-400 uppercase">{language} Locale</span>
                    </div>

                    <div className="space-y-2">
                      {[
                        { key: 'pushEnabled', label: 'Push Notifications (In-App & WebPush)' },
                        { key: 'smsEnabled', label: 'SMS Alerts (Ethio Telecom Gateway)' },
                        { key: 'emailEnabled', label: 'Email Dispatches' },
                        { key: 'promotionalEnabled', label: 'Promotional & Ad Campaigns' },
                        { key: 'orderNotifications', label: 'Order Confirmation & Updates' },
                        { key: 'deliveryNotifications', label: 'Live Driver & Delivery Updates' },
                      ].map((pref) => {
                        const checked = Boolean(
                          notificationPreferences[pref.key as keyof typeof notificationPreferences]
                        );
                        return (
                          <label
                            key={pref.key}
                            className="flex items-center justify-between py-1 cursor-pointer"
                          >
                            <span className="text-stone-300">{pref.label}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                updateNotificationPreferences({
                                  [pref.key]: e.target.checked,
                                })
                              }
                              className="rounded accent-emerald-500 w-4 h-4 cursor-pointer"
                            />
                          </label>
                        );
                      })}

                      <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
                        <span className="flex items-center gap-1.5">
                          <Lock className="w-3 h-3 text-emerald-400" />
                          <span>Critical Transactional & Security Alerts</span>
                        </span>
                        <span className="text-emerald-400 font-bold">Always Active</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="max-h-80 overflow-y-auto divide-y divide-stone-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-stone-400">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const displayTitle = n.title || t(n.titleKey);
                        const displayMsg = n.message || t(n.messageKey);
                        return (
                          <div
                            key={n.id}
                            onClick={() => markNotificationRead(n.id)}
                            className={`p-3.5 text-xs transition-colors cursor-pointer hover:bg-stone-800/70 ${
                              !n.isRead ? 'bg-stone-800/40' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-white flex items-center gap-1.5">
                                {n.type === 'VISIT_ALERT' || n.type === 'STOCK' ? (
                                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                ) : null}
                                {displayTitle}
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-stone-800 text-stone-400 font-bold">
                                  {n.type}
                                </span>
                                {!n.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1" />
                                )}
                              </div>
                            </div>
                            <p className="text-stone-400 mt-1 leading-relaxed">{displayMsg}</p>
                            <span className="text-[10px] text-stone-500 mt-1.5 block">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Avatar Badge */}
          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-stone-800">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
              alt={currentUser?.name || 'User'}
              className="w-8 h-8 rounded-full bg-stone-800 border border-stone-700"
            />
            <div className="text-left leading-tight">
              <div className="text-xs font-semibold text-white truncate max-w-[120px]">
                {currentUser?.name || 'Platform User'}
              </div>
              <div className="text-[10px] text-emerald-400 font-medium">
                {effectiveRole.replace(/_/g, ' ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
