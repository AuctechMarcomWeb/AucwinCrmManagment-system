import React, { useEffect, useState } from 'react'
import {
  Building2, CheckCircle, XCircle, CreditCard, IndianRupee,
  TrendingUp, AlertTriangle, ArrowRight, CalendarDays,
  Percent, Clock, BarChart3,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts'
import { Skeleton, Tag } from 'antd'
import { getRequest } from '../../Helpers'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

/* ─── Count-up animation ─── */
function useCountUp(target, dur = 1000) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!target) return setV(0)
    let cur = 0; const step = target / (dur / 16)
    const t = setInterval(() => {
      cur += step
      if (cur >= target) { setV(target); clearInterval(t) }
      else setV(Math.floor(cur))
    }, 16)
    return () => clearInterval(t)
  }, [target])
  return v
}
const AnimNum = ({ v, pre = '', suf = '' }) => {
  const n = useCountUp(parseFloat(String(v || 0).replace(/[^0-9.]/g, '')) || 0)
  return <>{pre}{n.toLocaleString('en-IN')}{suf}</>
}

/* ─── KPI Card ─── */
const KPI = ({ label, value, pre = '', suf = '', sub, Icon, iconBg, iconColor, borderColor, onClick }) => (
  <div onClick={onClick}
    className={`bg-white rounded-xl border border-gray-200 border-l-4 ${borderColor} p-4 flex items-center gap-3.5 ${onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''} transition-all duration-200`}>
    <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
      <Icon size={20} className={iconColor} />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-xs text-gray-500 font-medium truncate">{label}</p>
      <p className="text-xl font-bold text-gray-800 leading-tight">
        <AnimNum v={value} pre={pre} suf={suf} />
      </p>
      {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
)

/* ─── Skeleton ─── */
const PageSkeleton = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
          <Skeleton active paragraph={{ rows: 2 }} title={false} />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    </div>
  </div>
)

/* ═══════════════════════════════════════
   ADMIN DASHBOARD
═══════════════════════════════════════ */
export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [d, setD]             = useState(null)
  const navigate              = useNavigate()
  const today = dayjs().format('dddd, DD MMMM YYYY')

  useEffect(() => {
    getRequest('platform/dashboard')
      .then(r => { if (r?.data?.success) setD(r.data.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageSkeleton />
  if (!d) return <div className="text-center py-20 text-gray-400">Failed to load dashboard</div>

  const { companies, subscriptions: sub, planDistribution = [], revenueTrend = [], recentCompanies = [] } = d

  const activePct   = companies.total > 0 ? Math.round((companies.active   / companies.total) * 100) : 0
  const inactivePct = companies.total > 0 ? Math.round((companies.inactive / companies.total) * 100) : 0

  return (
    <div className="min-h-screen space-y-4">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">Platform-wide CRM management overview</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm self-start">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-medium text-gray-600">{today}</span>
        </div>
      </div>

      {/* ── Company KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI label="Total Companies"    value={companies.total}    Icon={Building2}   iconBg="bg-blue-50"   iconColor="text-blue-600"   borderColor="border-l-blue-500"
          sub={`${companies.active} active · ${companies.inactive} inactive`}
          onClick={() => navigate('/app-management/listing')} />
        <KPI label="Active Companies"   value={companies.active}   Icon={CheckCircle} iconBg="bg-green-50"  iconColor="text-green-600"  borderColor="border-l-green-500"
          sub={`${activePct}% of total`} />
        <KPI label="Inactive Companies" value={companies.inactive} Icon={XCircle}     iconBg="bg-rose-50"   iconColor="text-rose-500"   borderColor="border-l-rose-500"
          sub={`${inactivePct}% of total`} />
        <KPI label="Total Revenue"      value={sub.totalRevenue}   Icon={IndianRupee} iconBg="bg-violet-50" iconColor="text-violet-600" borderColor="border-l-violet-500"
          pre="₹" sub={`${sub.active} active subscriptions`} />
      </div>

      {/* ── Billing KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI label="This Month Collected" value={sub.thisMonthCollected} pre="₹" Icon={TrendingUp}    iconBg="bg-emerald-50" iconColor="text-emerald-600" borderColor="border-l-emerald-500"
          sub={`${sub.thisMonthPaidCount} companies paid`} />
        <KPI label="Outstanding"          value={sub.thisMonthPending}   pre="₹" Icon={Clock}         iconBg="bg-amber-50"   iconColor="text-amber-600"   borderColor="border-l-amber-500"
          sub={`${sub.thisMonthUnpaidCount} pending`} />
        <KPI label="Overdue Payments"     value={sub.overdueAmount}      pre="₹" Icon={AlertTriangle} iconBg="bg-red-50"     iconColor="text-red-500"     borderColor="border-l-red-500"
          sub={`${sub.overdueCount} overdue`}
          onClick={() => navigate('/reports/overdue')} />
        <KPI label="Collection Rate"      value={sub.collectionRate}     suf="%" Icon={Percent}       iconBg="bg-teal-50"    iconColor="text-teal-600"    borderColor="border-l-teal-500"
          sub="This month" />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

        {/* Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Revenue Trend</h2>
              <p className="text-xs text-gray-400">Billed vs Collected — last 6 months</p>
            </div>
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-1 rounded-full">
              Last 6 Months
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueTrend} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1000 ? `₹${v/1000}k` : `₹${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', fontSize: 12 }}
                formatter={(v, n) => [`₹${Number(v).toLocaleString('en-IN')}`, n]}
                cursor={{ fill: '#f8fafc' }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Bar dataKey="billed"    name="Billed"    fill="#c7d2fe" radius={[4, 4, 0, 0]} />
              <Bar dataKey="collected" name="Collected" fill="#0c3b73" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Plan Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Plan Distribution</h2>
              <p className="text-xs text-gray-400">Companies per plan</p>
            </div>
            <button onClick={() => navigate('/reports/plan-distribution')}
              className="text-xs text-[#0c3b73] hover:underline font-medium flex items-center gap-1">
              View <ArrowRight size={12} />
            </button>
          </div>
          {planDistribution.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400 text-xs">No plan data</div>
          ) : (
            <div className="space-y-3">
              {planDistribution.map((p, i) => {
                const maxCount = planDistribution[0]?.count || 1
                const pct = Math.round((p.count / maxCount) * 100)
                const colors = ['#0c3b73', '#3b82f6', '#6366f1', '#8b5cf6', '#a78bfa']
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700 truncate max-w-[140px]">{p.name}</span>
                      <span className="font-bold text-gray-800 ml-2">{p.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: colors[i] || '#0c3b73' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Company status summary */}
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2">
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-500">Active</p>
              <p className="text-xl font-bold text-green-700">{companies.active}</p>
              <p className="text-[10px] text-green-600 font-semibold">{activePct}%</p>
            </div>
            <div className="bg-rose-50 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-500">Inactive</p>
              <p className="text-xl font-bold text-rose-600">{companies.inactive}</p>
              <p className="text-[10px] text-rose-500 font-semibold">{inactivePct}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

        {/* Quick Stats */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-bold text-gray-800 mb-4">Subscription Overview</h2>
          <div className="space-y-3">
            {[
              { label: 'Total Subscriptions', value: sub.total,  color: '#6366f1', pct: 100 },
              { label: 'Active Plans',         value: sub.active, color: '#10b981', pct: sub.total > 0 ? Math.round((sub.active / sub.total) * 100) : 0 },
              { label: 'Overdue',              value: sub.overdueCount, color: '#f43f5e', pct: sub.total > 0 ? Math.round((sub.overdueCount / sub.total) * 100) : 0 },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500 font-medium">{item.label}</span>
                  <span className="font-bold text-gray-800">{item.value}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.max(item.pct, item.value > 0 ? 4 : 0)}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            {[
              { label: 'Collection Rate',  value: `${sub.collectionRate}%`,                              color: 'success'  },
              { label: 'This Month Paid',  value: `₹${(sub.thisMonthCollected || 0).toLocaleString('en-IN')}`, color: 'success'  },
              { label: 'This Month Due',   value: `₹${(sub.thisMonthPending   || 0).toLocaleString('en-IN')}`, color: 'warning'  },
            ].map(r => (
              <div key={r.label} className="flex justify-between items-center">
                <span className="text-xs text-gray-500">{r.label}</span>
                <Tag color={r.color} className="text-xs font-semibold m-0">{r.value}</Tag>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Companies */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Recently Added Companies</h2>
              <p className="text-xs text-gray-400">Latest 5 registered companies</p>
            </div>
            <button onClick={() => navigate('/app-management/listing')}
              className="flex items-center gap-1 text-xs font-semibold text-[#0c3b73] hover:text-[#0a2f5c] bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition">
              View All <ArrowRight size={12} />
            </button>
          </div>

          {recentCompanies.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No companies registered yet</div>
          ) : (
            <div className="space-y-1">
              {recentCompanies.map((c, i) => (
                <div key={i}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate('/app-management/listing')}>
                  {/* Logo / avatar */}
                  {c.logo ? (
                    <img src={c.logo} alt=""
                      className="w-9 h-9 rounded-xl object-contain border border-gray-100 flex-shrink-0"
                      onError={e => e.target.style.display = 'none'} />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[#0c3b73]/10 border border-[#0c3b73]/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-[#0c3b73]">
                        {(c.name || c.subdomain || '?').slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.subdomain}</p>
                  </div>
                  {/* Software */}
                  <Tag color="blue" className="text-xs font-semibold uppercase flex-shrink-0">
                    {c.software || 'crm'}
                  </Tag>
                  {/* Status */}
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${
                    c.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${c.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                    {c.is_active ? 'Active' : 'Inactive'}
                  </span>
                  {/* Date */}
                  <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                    <CalendarDays size={11} />
                    {dayjs(c.createdAt).format('DD MMM YY')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
