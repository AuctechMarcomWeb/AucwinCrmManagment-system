/**
 * DefaultLayout.jsx
 * AucWin CRM Super Admin layout — matches AucwinmainSoftware design exactly.
 * Dark navy sidebar (#0F2F58) + teal accent (#12ACA2) + Manrope font.
 */
import React, { useEffect, useState, useContext, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, UserPlus, Layers, Gift, History,
  BarChart2, HelpCircle, MessageSquare, Bell, ChevronDown,
  LogOut, Menu, X, Settings, ChevronRight,
} from 'lucide-react'
import clsx from 'clsx'
import { getRequest } from '../Helpers'
import { deleteCookie } from '../Hooks/cookie'
import { AppContext } from '../Context/AppContext'
import { useRoles } from '../Context/AuthContext'
import { COOKIE_NAME } from '../Helpers'

/* ── NAV CONFIG ─────────────────────────────────────────────── */
const NAV_MAIN = [
  { key: 'dashboard',    label: 'Admin Dashboard',     to: '/dashboard',              icon: LayoutDashboard, color: '#4F46E5', bg: '#E0E7FF' },
  { key: 'crm',         label: 'CRM Management',       to: '/app-management/listing', icon: Building2,       color: '#0F766E', bg: '#CCFBF1' },
  { key: 'leads',       label: 'Leads & Registrations',to: '/leads-registrations',    icon: UserPlus,        color: '#DB2777', bg: '#FCE7F3' },
  { key: 'plans',       label: 'Subscription Plans',   to: '/subscription-plans',     icon: Layers,          color: '#7C3AED', bg: '#EDE9FE' },
  { key: 'trial',       label: 'Free Trial Packages',  to: '/free-trial',             icon: Gift,            color: '#D97706', bg: '#FEF3C7' },
  { key: 'history',     label: 'Subscription History', to: '/subscription-history',   icon: History,         color: '#EA580C', bg: '#FFEDD5' },
]

const NAV_REPORTS = [
  { key: 'billing',     label: 'Billing Report',       to: '/reports/billing',            icon: BarChart2, color: '#0284C7', bg: '#E0F2FE' },
  { key: 'crm-report',  label: 'CRM-wise Report',      to: '/reports/crm',                icon: BarChart2, color: '#0284C7', bg: '#E0F2FE' },
  { key: 'overdue',     label: 'Overdue Payments',     to: '/reports/overdue',            icon: BarChart2, color: '#DC2626', bg: '#FEE2E2' },
  { key: 'collection',  label: 'Collection Summary',   to: '/reports/collection-summary', icon: BarChart2, color: '#16A34A', bg: '#DCFCE7' },
  { key: 'plan-dist',   label: 'Plan Distribution',    to: '/reports/plan-distribution',  icon: BarChart2, color: '#7C3AED', bg: '#EDE9FE' },
]

const NAV_SUPPORT = [
  { key: 'support',     label: 'Help & Support',       to: '/help-support',    icon: HelpCircle,    color: '#0D9488', bg: '#CCFBF1' },
  { key: 'faq',         label: 'FAQ',                  to: '/faq',             icon: HelpCircle,    color: '#6B7280', bg: '#F3F4F6' },
  { key: 'inquiries',   label: 'Contact Inquiries',    to: '/contact-inquiries',icon: MessageSquare, color: '#7C3AED', bg: '#EDE9FE' },
  { key: 'newsletter',  label: 'Newsletter',           to: '/newsletter',      icon: Bell,          color: '#D97706', bg: '#FEF3C7' },
]

/* ── Avatar ─────────────────────────────────────────────────── */
function Avatar({ name, size = 32 }) {
  const initials = (name ?? '?').split(' ').map(s => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
  const palette = ['#0E7C86','#16304F','#6B4A9E','#2F7D4A','#B7791F','#2A4466']
  const bg = palette[[...(name ?? '')].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length]
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.36) }}>
      {initials}
    </div>
  )
}

/* ── NavItem ─────────────────────────────────────────────────── */
function NavItem({ m, onClick }) {
  const Icon = m.icon
  return (
    <NavLink to={m.to} onClick={onClick} end={m.to === '/dashboard'}
      className={({ isActive }) => clsx(
        'group relative flex min-h-[38px] items-center gap-3 rounded-xl px-2.5 py-1 text-[13.5px] font-semibold transition-colors',
        isActive
          ? 'bg-white/[.13] text-white'
          : 'text-white/80 hover:bg-white/[.07] hover:text-white'
      )}
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-teal-500" />}
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors"
            style={isActive ? { background: '#12ACA2', color: '#fff' } : { background: m.bg, color: m.color }}>
            <Icon size={14} strokeWidth={2.3} />
          </span>
          <span className="flex-1 truncate">{m.label}</span>
        </>
      )}
    </NavLink>
  )
}

/* ── Section Label ───────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <p className="mb-1 mt-3 shrink-0 px-2.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#9FB3CC]">
      {children}
    </p>
  )
}

/* ── Reports accordion ───────────────────────────────────────── */
function ReportsNav({ onClick }) {
  const loc = useLocation()
  const isAnyActive = NAV_REPORTS.some(r => loc.pathname.startsWith(r.to))
  const [open, setOpen] = useState(isAnyActive)

  return (
    <div>
      <button onClick={() => setOpen(v => !v)}
        className={clsx(
          'group flex w-full min-h-[38px] items-center gap-3 rounded-xl px-2.5 py-1 text-[13.5px] font-semibold transition-colors',
          isAnyActive ? 'bg-white/[.13] text-white' : 'text-white/80 hover:bg-white/[.07] hover:text-white'
        )}>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={isAnyActive ? { background: '#12ACA2', color: '#fff' } : { background: '#E0F2FE', color: '#0284C7' }}>
          <BarChart2 size={14} strokeWidth={2.3} />
        </span>
        <span className="flex-1 truncate text-left">Reports</span>
        <ChevronRight size={13} className={clsx('transition-transform text-white/40', open && 'rotate-90')} />
      </button>
      {open && (
        <div className="ml-4 mt-0.5 border-l border-white/10 pl-3 space-y-0.5">
          {NAV_REPORTS.map(r => (
            <NavLink key={r.key} to={r.to} onClick={onClick}
              className={({ isActive }) => clsx(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-medium transition-colors',
                isActive ? 'bg-white/[.12] text-white' : 'text-white/60 hover:text-white hover:bg-white/[.06]'
              )}>
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70 flex-shrink-0" />
              {r.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Main Layout ─────────────────────────────────────────────── */
export default function DefaultLayout() {
  const navigate   = useNavigate()
  const location   = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, setUser } = useContext(AppContext)
  const { setRole } = useRoles()

  /* load profile */
  useEffect(() => {
    const saved = localStorage.getItem('aucwin_crm_user')
    if (!saved) { navigate('/login'); return }
    getRequest('auth/me')
      .then(res => {
        const profile = res?.data?.data || res?.data
        setUser(profile)
        setRole(profile?.role)
      })
      .catch(err => {
        if (err?.response?.status === 401) {
          deleteCookie(COOKIE_NAME)
          localStorage.removeItem('aucwin_crm_user')
          navigate('/login')
        }
      })
  }, [])

  /* close mobile menu on route change */
  useEffect(() => setMobileOpen(false), [location.pathname])

  const logOut = () => {
    deleteCookie(COOKIE_NAME)
    localStorage.removeItem('aucwin_crm_user')
    setUser(null)
    navigate('/login')
    window.location.reload()
  }

  const close = () => setMobileOpen(false)

  /* Sidebar content */
  const sidebar = (
    <div className="flex h-full flex-col" style={{ background: '#0F2F58' }}>

      {/* Logo */}
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <div className="flex flex-col">
          <span className="text-lg font-extrabold tracking-tight text-white leading-tight">AucWin CRM</span>
          <span className="text-[11px] font-medium text-teal-400 leading-tight">Super Admin</span>
        </div>
        <button className="rounded-lg p-1 text-white/70 hover:text-white lg:hidden" onClick={close}>
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <SectionLabel>Main</SectionLabel>
        {NAV_MAIN.map(m => <NavItem key={m.key} m={m} onClick={close} />)}

        <SectionLabel>Analytics</SectionLabel>
        <ReportsNav onClick={close} />

        <SectionLabel>Support</SectionLabel>
        {NAV_SUPPORT.map(m => <NavItem key={m.key} m={m} onClick={close} />)}
      </nav>

      {/* User card */}
      <div className="m-3 mt-1 flex items-center gap-3 rounded-2xl p-2.5 ring-1 ring-white/10"
        style={{ background: 'rgba(255,255,255,.08)' }}>
        <Avatar name={user?.full_name || user?.name || 'Admin'} size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-white">
            {user?.full_name || user?.name || 'Super Admin'}
          </div>
          <div className="truncate text-[11px] font-medium" style={{ color: '#B8C7DA' }}>
            {user?.role || 'SuperAdmin'}
          </div>
        </div>
        <button title="Sign out"
          className="rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          onClick={logOut}>
          <LogOut size={15} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen" style={{ background: '#F1F4F8' }}>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 lg:block">
        <div className="relative h-full">{sidebar}</div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 backdrop-blur-[2px]"
            style={{ background: 'rgba(15,47,88,.6)' }}
            onClick={close} />
          <aside className="absolute inset-y-0 left-0 w-[272px]" style={{ boxShadow: '0 24px 60px -18px rgba(15,47,88,.35)' }}>
            <div className="relative h-full">{sidebar}</div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 shadow-sm sm:px-5 lg:px-6"
          style={{ background: '#0F2F58', borderColor: 'rgba(255,255,255,.1)' }}>
          <button className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </button>

          {/* Brand (mobile) */}
          <span className="font-extrabold text-white lg:hidden">AucWin CRM</span>

          <div className="ml-auto flex items-center gap-2">
            {/* User pill */}
            <div className="flex items-center gap-2 rounded-xl px-3 py-1.5"
              style={{ background: 'rgba(255,255,255,.1)' }}>
              <Avatar name={user?.full_name || user?.name || 'Admin'} size={28} />
              <div className="hidden sm:block text-left">
                <div className="text-[13px] font-bold text-white leading-tight truncate max-w-[140px]">
                  {user?.full_name || user?.name || 'Super Admin'}
                </div>
                <div className="text-[11px] leading-tight" style={{ color: '#B8C7DA' }}>
                  {user?.role || 'SuperAdmin'}
                </div>
              </div>
              <button onClick={logOut} title="Sign out"
                className="ml-1 rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="w-full min-w-0 flex-1 p-4 sm:p-5 lg:px-6 lg:py-5">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
