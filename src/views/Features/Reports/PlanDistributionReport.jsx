import React, { useState, useEffect, useCallback } from 'react'
import {
  PieChart, Users, Zap, CreditCard, AlertTriangle,
  Download, RefreshCw, TrendingUp, Clock, XCircle, CheckCircle,
} from 'lucide-react'
import { Table, Empty } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest } from '../../../Helpers'

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

const daysLeft = (endDate) => {
  if (!endDate) return null
  return dayjs(endDate).diff(dayjs(), 'day')
}

/* ─── Status config ─── */
const PLAN_STATUS = {
  ACTIVE:    { label: 'Active',    bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  TRIAL:     { label: 'Trial',     bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200'    },
  EXPIRED:   { label: 'Expired',   bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-300'    },
  CANCELLED: { label: 'Cancelled', bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200'     },
  PENDING:   { label: 'Pending',   bg: 'bg-yellow-50',  text: 'text-yellow-700',  border: 'border-yellow-200'  },
}

const PAID_STATUS = {
  PAID:    { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  label: 'Paid'    },
  UNPAID:  { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    label: 'Unpaid'  },
  PENDING: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', label: 'Pending' },
  OVERDUE: { bg: 'bg-rose-50',   text: 'text-rose-700',   border: 'border-rose-200',   label: 'Overdue' },
}

const StatusBadge = ({ status, map }) => {
  const c = map[status] || { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', label: status || '—' }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {c.label}
    </span>
  )
}

/* ─── Distribution Tile ─── */
const Tile = ({ label, count, Icon, color, onClick, active }) => {
  const pal = {
    blue:    ['bg-blue-50',    'text-blue-600',    'border-blue-200',    'bg-blue-600'   ],
    green:   ['bg-green-50',   'text-green-600',   'border-green-200',   'bg-green-600'  ],
    cyan:    ['bg-cyan-50',    'text-cyan-600',    'border-cyan-200',    'bg-cyan-600'   ],
    gray:    ['bg-gray-100',   'text-gray-600',    'border-gray-200',    'bg-gray-500'   ],
    red:     ['bg-red-50',     'text-red-600',     'border-red-200',     'bg-red-600'    ],
    amber:   ['bg-amber-50',   'text-amber-600',   'border-amber-200',   'bg-amber-500'  ],
    orange:  ['bg-orange-50',  'text-orange-600',  'border-orange-200',  'bg-orange-500' ],
  }[color] || ['bg-blue-50', 'text-blue-600', 'border-blue-200', 'bg-blue-600']
  return (
    <button
      onClick={onClick}
      className={`bg-white rounded-xl border-2 p-4 flex flex-col items-start gap-2 shadow-sm hover:shadow-md transition-all text-left w-full ${
        active ? `border-current ${pal[1]}` : `border-gray-200`
      }`}
    >
      <div className={`w-9 h-9 rounded-xl ${pal[0]} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${pal[1]}`} />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{count}</p>
      </div>
    </button>
  )
}

const TABS = ['All', 'ACTIVE', 'TRIAL', 'EXPIRED', 'PENDING']

/* ══════════════════════════════════════════════
   PLAN DISTRIBUTION REPORT
══════════════════════════════════════════════ */
export default function PlanDistributionReport() {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab]         = useState('All')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getRequest('subscription?isPagination=false')
      const d   = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load plan distribution data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── Counts ── */
  const countOf = (status) => data.filter(r => r.status === status).length
  const expiringSoon = data.filter(r => {
    const dl = daysLeft(r.currentPlan?.endDate)
    return dl !== null && dl >= 0 && dl <= 30 && r.status === 'ACTIVE'
  })

  /* ── Filtered list ── */
  const filtered = tab === 'All' ? data : data.filter(r => r.status === tab)

  /* ── Export ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data to export')
    const src = tab === 'All' ? data : filtered
    const rows = src.map((r, i) => {
      const dl = daysLeft(r.currentPlan?.endDate)
      return {
        Sr: i + 1,
        Company: tenantName(r),
        Subdomain: r.tenantDetails?.subdomain || '',
        'Plan Name': r.currentPlan?.name || '',
        'Billing Cycle': r.currentPlan?.billingCycle || '',
        Status: r.status || '',
        'Valid Till': r.currentPlan?.endDate ? dayjs(r.currentPlan.endDate).format('DD MMM YYYY') : '',
        'Days Left': dl ?? '',
        'Payment Status': r.paidStatus || '',
        isTrial: r.isTrial ? 'Yes' : 'No',
      }
    })
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Plan Distribution')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `plan-distribution-${dayjs().format('YYYY-MM-DD')}.xlsx`)
  }

  /* ── Columns ── */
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
    { title: 'Plan Name', render: (_, r) => r.currentPlan?.name || <span className="text-gray-400">—</span> },
    { title: 'Billing Cycle', render: (_, r) => r.currentPlan?.billingCycle || '—', width: 110 },
    { title: 'Status', render: (_, r) => <StatusBadge status={r.status} map={PLAN_STATUS} />, width: 110 },
    {
      title: 'Valid Till',
      width: 160,
      render: (_, r) => {
        const dl = daysLeft(r.currentPlan?.endDate)
        const dateStr = r.currentPlan?.endDate ? dayjs(r.currentPlan.endDate).format('DD MMM YYYY') : '—'
        if (dl === null) return dateStr
        const warn = dl <= 30 && dl >= 0
        const expired = dl < 0
        return (
          <div>
            <p className={`text-sm font-medium ${expired ? 'text-gray-400 line-through' : warn ? 'text-orange-700' : 'text-gray-700'}`}>
              {dateStr}
            </p>
            <p className={`text-xs mt-0.5 ${expired ? 'text-gray-400' : warn ? 'text-orange-600 font-semibold' : 'text-gray-400'}`}>
              {expired ? `Expired ${Math.abs(dl)}d ago` : dl === 0 ? 'Expires today!' : `${dl} days left`}
            </p>
          </div>
        )
      },
      sorter: (a, b) => {
        const da = daysLeft(a.currentPlan?.endDate) ?? 9999
        const db = daysLeft(b.currentPlan?.endDate) ?? 9999
        return da - db
      },
    },
    { title: 'Payment Status', render: (_, r) => <StatusBadge status={r.paidStatus} map={PAID_STATUS} />, width: 130 },
  ]

  return (
    <div className="p-5 space-y-5 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
            <PieChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Plan Distribution</h1>
            <p className="text-xs text-gray-500">Which companies are on which plans</p>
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

      {/* Expiry Warning Banner */}
      {!loading && expiringSoon.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-orange-800">
              {expiringSoon.length} {expiringSoon.length === 1 ? 'subscription is' : 'subscriptions are'} expiring within 30 days
            </p>
            <p className="text-xs text-orange-600 mt-0.5">
              {expiringSoon.map(r => tenantName(r)).slice(0, 5).join(', ')}{expiringSoon.length > 5 ? ` and ${expiringSoon.length - 5} more…` : ''}
            </p>
          </div>
        </div>
      )}

      {/* Distribution Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Tile label="Total"          count={data.length}            Icon={PieChart}      color="blue"   onClick={() => setTab('All')}       active={tab === 'All'}       />
        <Tile label="Active"         count={countOf('ACTIVE')}      Icon={CheckCircle}   color="green"  onClick={() => setTab('ACTIVE')}    active={tab === 'ACTIVE'}    />
        <Tile label="Trial"          count={countOf('TRIAL')}       Icon={Zap}           color="cyan"   onClick={() => setTab('TRIAL')}     active={tab === 'TRIAL'}     />
        <Tile label="Expired"        count={countOf('EXPIRED')}     Icon={XCircle}       color="gray"   onClick={() => setTab('EXPIRED')}   active={tab === 'EXPIRED'}   />
        <Tile label="Cancelled"      count={countOf('CANCELLED')}   Icon={XCircle}       color="red"    onClick={() => setTab('All')}       active={false}               />
        <Tile label="Expiring Soon"  count={expiringSoon.length}    Icon={AlertTriangle} color="orange" onClick={() => setTab('All')}       active={false}               />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm w-fit">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tab === t ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {t === 'All' ? `All (${data.length})` : `${t} (${countOf(t)})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 20, showTotal: (t) => `Total ${t} subscriptions`, showSizeChanger: false }}
          scroll={{ x: 900 }}
          size="middle"
          rowClassName={(r) => {
            const dl = daysLeft(r.currentPlan?.endDate)
            if (dl !== null && dl >= 0 && dl <= 30 && r.status === 'ACTIVE') return 'bg-orange-50/40'
            return ''
          }}
          locale={{ emptyText: <Empty description="No subscriptions found" /> }}
        />
      </div>
    </div>
  )
}
