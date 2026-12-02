import React, { useState, useEffect, useCallback } from 'react'
import {
  TrendingUp, IndianRupee, Building2, CheckCircle,
  Clock, AlertCircle, Download, RefreshCw, Percent, BarChart2,
} from 'lucide-react'
import { Empty } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest } from '../../../Helpers'

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

/* ─── Status Bar ─── */
const StatusBar = ({ paid, pending, overdue, total }) => {
  if (!total) return null
  const paidPct    = Math.round((paid    / total) * 100)
  const pendingPct = Math.round((pending / total) * 100)
  const overduePct = Math.round((overdue / total) * 100)
  return (
    <div className="mb-5">
      <div className="flex justify-between mb-2">
        <span className="text-xs text-gray-500 font-medium">Payment Status Breakdown (by count)</span>
        <span className="text-xs font-bold text-blue-700">{total} total records</span>
      </div>
      <div className="h-3 rounded-full flex overflow-hidden bg-gray-100">
        {paidPct    > 0 && <div style={{ width: `${paidPct}%`    }} className="bg-green-500 transition-all duration-500" title={`Paid: ${paid}`} />}
        {pendingPct > 0 && <div style={{ width: `${pendingPct}%` }} className="bg-amber-400 transition-all duration-500" title={`Pending: ${pending}`} />}
        {overduePct > 0 && <div style={{ width: `${overduePct}%` }} className="bg-rose-500 transition-all duration-500" title={`Overdue: ${overdue}`} />}
      </div>
      <div className="flex gap-4 mt-2">
        <span className="flex items-center gap-1 text-xs text-green-700"><span className="w-2.5 h-2.5 rounded-sm bg-green-500 inline-block" /> Paid {paidPct}% ({paid})</span>
        <span className="flex items-center gap-1 text-xs text-amber-700"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Pending {pendingPct}% ({pending})</span>
        <span className="flex items-center gap-1 text-xs text-rose-700"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Overdue {overduePct}% ({overdue})</span>
      </div>
    </div>
  )
}

/* ─── KPI Card ─── */
const KPI = ({ label, value, sub, Icon, color }) => {
  const pal = {
    blue:   ['bg-blue-50',   'text-blue-600',   'border-blue-100'  ],
    green:  ['bg-green-50',  'text-green-600',  'border-green-100' ],
    red:    ['bg-red-50',    'text-red-600',    'border-red-100'   ],
    amber:  ['bg-amber-50',  'text-amber-600',  'border-amber-100' ],
    violet: ['bg-violet-50', 'text-violet-600', 'border-violet-100'],
    teal:   ['bg-teal-50',   'text-teal-600',   'border-teal-100'  ],
  }[color] || ['bg-blue-50', 'text-blue-600', 'border-blue-100']
  return (
    <div className={`bg-white rounded-xl border ${pal[2]} p-4 flex items-center gap-3 shadow-sm`}>
      <div className={`w-10 h-10 rounded-xl ${pal[0]} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${pal[1]}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-gray-800 leading-tight truncate">{value}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

/* ─── Company Card ─── */
const CompanyCard = ({ row }) => {
  const paid  = row.paidStatus === 'PAID'
  const overdue = row.paidStatus === 'OVERDUE'
  const payBg  = paid ? 'bg-green-50 border-green-200' : overdue ? 'bg-rose-50 border-rose-200' : 'bg-amber-50 border-amber-200'
  const payTxt = paid ? 'text-green-700' : overdue ? 'text-rose-700' : 'text-amber-700'
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <p className="font-semibold text-gray-800 text-sm truncate flex-1 mr-2">{tenantName(row)}</p>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${payBg} ${payTxt}`}>{row.paidStatus}</span>
      </div>
      <p className="text-xs text-gray-500 mb-1">{row.currentPlan?.name || '—'} · {row.currentPlan?.billingCycle || ''}</p>
      <p className="text-lg font-bold text-gray-700">{fmt(row.totalAmount)}</p>
      {row.dueDate && (
        <p className="text-xs text-gray-400 mt-1">
          Due: {dayjs(row.dueDate).format('DD MMM YYYY')}
        </p>
      )}
    </div>
  )
}

const TABS = ['All', 'PAID', 'PENDING', 'OVERDUE']

/* ══════════════════════════════════════════════
   COLLECTION SUMMARY REPORT
══════════════════════════════════════════════ */
export default function CollectionSummaryReport() {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab]         = useState('All')
  const [view, setView]       = useState('cards') // 'cards' | 'table'

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getRequest('subscription?isPagination=false')
      const d   = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load collection data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── KPIs ── */
  const totalBilled    = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const collected      = data.filter(r => r.paidStatus === 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const outstanding    = data.filter(r => r.paidStatus !== 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const paidCount      = data.filter(r => r.paidStatus === 'PAID').length
  const pendingCount   = data.filter(r => r.paidStatus === 'PENDING').length
  const overdueCount   = data.filter(r => r.paidStatus === 'OVERDUE').length
  const activeCount    = data.filter(r => r.status === 'ACTIVE').length
  const recoveryRate   = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0

  /* unique companies */
  const uniqueCompanies = new Set(data.map(r => r.workspaceId || r.tenantDetails?.subdomain).filter(Boolean)).size

  /* ── Filtered list ── */
  const filtered = tab === 'All' ? data : data.filter(r => r.paidStatus === tab)

  /* ── Export ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data to export')
    const rows = data.map((r, i) => ({
      Sr: i + 1,
      Company: tenantName(r),
      Plan: r.currentPlan?.name || '',
      'Billing Cycle': r.currentPlan?.billingCycle || '',
      Amount: r.totalAmount || 0,
      Status: r.status || '',
      'Payment Status': r.paidStatus || '',
      'Billing Month': r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '',
      'Due Date': r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '',
      'Paid Date': r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Collection Summary')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `collection-summary-${dayjs().format('YYYY-MM-DD')}.xlsx`)
  }

  /* ── Table columns ── */
  const columns = [
    { title: 'Sr', width: 52, render: (_, __, i) => i + 1, align: 'center' },
    {
      title: 'Company',
      render: (_, r) => (
        <div>
          <p className="font-semibold text-gray-800 text-sm">{tenantName(r)}</p>
          {r.tenantDetails?.subdomain && <p className="text-xs text-gray-400">{r.tenantDetails.subdomain}</p>}
        </div>
      ),
    },
    { title: 'Plan', render: (_, r) => r.currentPlan?.name || '—' },
    { title: 'Amount', render: (_, r) => <span className="font-semibold">{fmt(r.totalAmount)}</span>, width: 110 },
    {
      title: 'Payment Status',
      render: (_, r) => {
        const cfg = {
          PAID:    ['bg-green-50', 'text-green-700', 'border-green-200'],
          PENDING: ['bg-amber-50', 'text-amber-700', 'border-amber-200'],
          OVERDUE: ['bg-rose-50',  'text-rose-700',  'border-rose-200' ],
          UNPAID:  ['bg-red-50',   'text-red-700',   'border-red-200'  ],
        }[r.paidStatus] || ['bg-gray-50', 'text-gray-600', 'border-gray-200']
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg[0]} ${cfg[1]} ${cfg[2]}`}>
            {r.paidStatus || '—'}
          </span>
        )
      },
      width: 130,
    },
    { title: 'Due Date', render: (_, r) => r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '—', width: 110 },
    { title: 'Paid Date', render: (_, r) => r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '—', width: 110 },
  ]

  return (
    <div className="p-5 space-y-5 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Collection Summary</h1>
            <p className="text-xs text-gray-500">Overall collection stats across all companies</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="flex items-center gap-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-3 py-2 rounded-lg">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={exportExcel} className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-3 py-2 rounded-lg">
            <Download size={14} /> Export Excel
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <KPI label="Total Companies"       value={uniqueCompanies}  Icon={Building2}    color="blue"   />
        <KPI label="Total Billed"          value={fmt(totalBilled)} Icon={IndianRupee}  color="violet" />
        <KPI label="Collected"             value={fmt(collected)}   Icon={CheckCircle}  color="green"  />
        <KPI label="Outstanding"           value={fmt(outstanding)} Icon={Clock}        color="amber"  />
        <KPI label="Recovery Rate"         value={`${recoveryRate}%`} sub={`${paidCount} paid`} Icon={Percent} color="teal" />
        <KPI label="Active Subscriptions"  value={activeCount}      Icon={TrendingUp}   color="blue"   />
      </div>

      {/* Status Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <StatusBar paid={paidCount} pending={pendingCount} overdue={overdueCount} total={data.length} />
      </div>

      {/* Tabs + View toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t === 'All' ? `All (${data.length})` : `${t} (${data.filter(r => r.paidStatus === t).length})`}
            </button>
          ))}
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setView('cards')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'cards' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            Cards
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'table' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            Table
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10">
          <Empty description="No records found" />
        </div>
      ) : view === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(row => <CompanyCard key={row._id} row={row} />)}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {columns.map(c => (
                  <th key={c.title} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {c.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={row._id} className="border-b border-gray-100 hover:bg-gray-50">
                  {columns.map(c => (
                    <td key={c.title} className="px-4 py-3 text-gray-700">
                      {c.render ? c.render(null, row, i) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
