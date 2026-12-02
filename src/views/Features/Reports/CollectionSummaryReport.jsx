import React, { useState, useEffect, useCallback } from 'react'
import {
  TrendingUp, IndianRupee, Building2, CheckCircle,
  Clock, AlertCircle, Download, RefreshCw, Percent,
  Filter, XCircle, CreditCard,
} from 'lucide-react'
import { Table, Select, Tag, Empty } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest } from '../../../Helpers'

const { Option } = Select

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

/* ─── Status configs ─── */
const PAY_CFG = {
  PAID:    { label: 'Paid',    color: 'success', bar: '#22c55e' },
  PENDING: { label: 'Pending', color: 'warning', bar: '#f59e0b' },
  OVERDUE: { label: 'Overdue', color: 'error',   bar: '#f43f5e' },
  UNPAID:  { label: 'Unpaid',  color: 'error',   bar: '#ef4444' },
}
const SUB_CFG = {
  ACTIVE:    { label: 'Active',    color: 'success'   },
  EXPIRED:   { label: 'Expired',   color: 'default'   },
  TRIAL:     { label: 'Trial',     color: 'processing'},
  CANCELLED: { label: 'Cancelled', color: 'error'     },
  PENDING:   { label: 'Pending',   color: 'warning'   },
}

/* ─── KPI Card ─── */
const KPI = ({ label, value, sub, Icon, iconBg, iconColor, borderColor }) => (
  <div className={`bg-white rounded-xl border-l-4 ${borderColor} border border-gray-200 p-4 flex items-center gap-3`}>
    <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
      <Icon size={20} className={iconColor} />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-gray-500 font-medium leading-tight">{label}</p>
      <p className="text-xl font-bold text-gray-800 leading-tight truncate">{value}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
)

/* ─── Status Bar ─── */
const StatusBar = ({ paid, pending, overdue, total }) => {
  if (!total) return null
  const paidPct    = Math.round((paid    / total) * 100)
  const pendingPct = Math.round((pending / total) * 100)
  const overduePct = Math.round((overdue / total) * 100)
  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-xs text-gray-500 font-semibold">Payment Breakdown</span>
        <span className="text-xs font-bold text-[#0c3b73]">{total} records</span>
      </div>
      <div className="h-2.5 rounded-full flex overflow-hidden bg-gray-100 mb-2">
        {paidPct    > 0 && <div style={{ width: `${paidPct}%`    }} className="bg-green-500 transition-all duration-500" />}
        {pendingPct > 0 && <div style={{ width: `${pendingPct}%` }} className="bg-amber-400 transition-all duration-500" />}
        {overduePct > 0 && <div style={{ width: `${overduePct}%` }} className="bg-rose-500 transition-all duration-500" />}
      </div>
      <div className="flex flex-wrap gap-4">
        {[
          { label: 'Paid',    pct: paidPct,    count: paid,    cls: 'bg-green-500 text-green-700' },
          { label: 'Pending', pct: pendingPct, count: pending, cls: 'bg-amber-400 text-amber-700' },
          { label: 'Overdue', pct: overduePct, count: overdue, cls: 'bg-rose-500 text-rose-700'   },
        ].map(({ label, pct, count, cls }) => (
          <span key={label} className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
            <span className={`w-2.5 h-2.5 rounded-sm ${cls.split(' ')[0]}`} />
            {label} <span className="font-bold">{pct}%</span> ({count})
          </span>
        ))}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   COLLECTION SUMMARY REPORT
══════════════════════════════════════════════ */
export default function CollectionSummaryReport() {
  const [data,    setData]    = useState([])
  const [loading, setLoading] = useState(false)

  /* Filters */
  const [filterPayment,  setFilterPayment]  = useState(null)
  const [filterStatus,   setFilterStatus]   = useState(null)
  const [filterCycle,    setFilterCycle]    = useState(null)
  const [filterPlanName, setFilterPlanName] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await getRequest('subscription?isPagination=false')
      const d    = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load collection data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── KPIs (always from full data) ── */
  const totalBilled  = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const collected    = data.filter(r => r.paidStatus === 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const outstanding  = data.filter(r => r.paidStatus !== 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const paidCount    = data.filter(r => r.paidStatus === 'PAID').length
  const pendingCount = data.filter(r => r.paidStatus === 'PENDING').length
  const overdueCount = data.filter(r => ['OVERDUE', 'UNPAID'].includes(r.paidStatus)).length
  const activeCount  = data.filter(r => r.status === 'ACTIVE').length
  const recoveryRate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0
  const uniqueCos    = new Set(data.map(r => r.workspaceId).filter(Boolean)).size

  /* ── Unique plan names for filter ── */
  const planNames = [...new Set(data.map(r => r.currentPlan?.name).filter(Boolean))]

  /* ── Filtered list ── */
  const filtered = data.filter(r => {
    if (filterPayment  && r.paidStatus                    !== filterPayment)  return false
    if (filterStatus   && r.status                        !== filterStatus)   return false
    if (filterCycle    && r.currentPlan?.billingCycle     !== filterCycle)    return false
    if (filterPlanName && r.currentPlan?.name             !== filterPlanName) return false
    return true
  })

  const hasFilter = filterPayment || filterStatus || filterCycle || filterPlanName
  const clearFilters = () => {
    setFilterPayment(null); setFilterStatus(null)
    setFilterCycle(null);   setFilterPlanName(null)
  }

  /* ── Export ── */
  const exportExcel = () => {
    if (!filtered.length) return toast.error('No data to export')
    const rows = filtered.map((r, i) => ({
      'Sr.':            i + 1,
      'Company':        tenantName(r),
      'Subdomain':      r.tenantDetails?.subdomain || '',
      'Plan':           r.currentPlan?.name || '',
      'Billing Cycle':  r.currentPlan?.billingCycle || '',
      'Amount (₹)':     r.totalAmount || 0,
      'Sub. Status':    r.status || '',
      'Payment Status': r.paidStatus || '',
      'Billing Month':  r.billingMonth || '',
      'Due Date':       r.dueDate  ? dayjs(r.dueDate).format('DD MMM YYYY')  : '',
      'Paid Date':      r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Collection Summary')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }),
      `collection-summary-${dayjs().format('YYYY-MM-DD')}.xlsx`)
    toast.success('Exported successfully')
  }

  /* ── Columns ── */
  const columns = [
    {
      title: 'Sr.',
      width: 56,
      align: 'center',
      render: (_, __, i) => <span className="text-xs text-gray-400 font-medium">{i + 1}</span>,
    },
    {
      title: 'Company',
      render: (_, r) => (
        <div className="flex items-center gap-2.5">
          {r.tenantDetails?.logo ? (
            <img src={r.tenantDetails.logo} alt=""
              className="w-8 h-8 rounded-lg object-contain border border-gray-100 flex-shrink-0"
              onError={e => e.target.style.display = 'none'} />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#0c3b73]/10 border border-[#0c3b73]/20 flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-[#0c3b73]">
                {tenantName(r).slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-800 text-sm leading-tight">{tenantName(r)}</p>
            {r.tenantDetails?.subdomain && (
              <p className="text-xs text-gray-400">{r.tenantDetails.subdomain}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Plan',
      render: (_, r) => (
        <div>
          <p className="text-sm font-medium text-gray-700">{r.currentPlan?.name || <span className="text-gray-400">No plan</span>}</p>
          {r.currentPlan?.billingCycle && (
            <Tag color={r.currentPlan.billingCycle === 'Yearly' ? 'green' : 'blue'} className="text-xs mt-0.5">
              {r.currentPlan.billingCycle}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Amount',
      width: 120,
      align: 'right',
      render: (_, r) => (
        <span className="text-sm font-bold text-gray-800">{fmt(r.totalAmount)}</span>
      ),
      sorter: (a, b) => Number(a.totalAmount || 0) - Number(b.totalAmount || 0),
    },
    {
      title: 'Sub. Status',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = SUB_CFG[r.status] || { label: r.status || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Payment',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = PAY_CFG[r.paidStatus] || { label: r.paidStatus || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Billing Month',
      width: 120,
      align: 'center',
      render: (_, r) => r.billingMonth ? (
        <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
          {dayjs(r.billingMonth + '-01').format('MMM YYYY')}
        </span>
      ) : <span className="text-gray-400 text-xs">—</span>,
    },
    {
      title: 'Due Date',
      width: 115,
      align: 'center',
      render: (_, r) => {
        if (!r.dueDate) return <span className="text-gray-400 text-xs">—</span>
        const isOverdue = dayjs().isAfter(dayjs(r.dueDate)) && r.paidStatus !== 'PAID'
        return (
          <span className={`text-xs font-medium ${isOverdue ? 'text-rose-600 font-semibold' : 'text-gray-500'}`}>
            {dayjs(r.dueDate).format('DD MMM YYYY')}
          </span>
        )
      },
    },
    {
      title: 'Paid Date',
      width: 115,
      align: 'center',
      render: (_, r) => r.paidDate ? (
        <span className="text-xs text-green-600 font-medium">{dayjs(r.paidDate).format('DD MMM YYYY')}</span>
      ) : <span className="text-gray-300 text-xs">—</span>,
    },
  ]

  return (
    <div className="min-h-screen">

      {/* ── Header ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0c3b73] rounded-xl flex items-center justify-center">
            <TrendingUp size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Collection Summary</h1>
            <p className="text-xs text-gray-400">Overall payment collection across all companies</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData}
            className="flex items-center gap-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-3 py-2 rounded-lg transition">
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={exportExcel}
            className="flex items-center gap-1.5 bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm font-semibold px-4 py-2 rounded-lg transition">
            <Download size={13} /> Export Excel
          </button>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <KPI label="Companies"        value={uniqueCos}         Icon={Building2}   iconBg="bg-blue-50"   iconColor="text-blue-600"   borderColor="border-l-blue-500"   />
        <KPI label="Total Billed"     value={fmt(totalBilled)}  Icon={IndianRupee} iconBg="bg-violet-50" iconColor="text-violet-600" borderColor="border-l-violet-500" />
        <KPI label="Collected"        value={fmt(collected)}    Icon={CheckCircle} iconBg="bg-green-50"  iconColor="text-green-600"  borderColor="border-l-green-500"  />
        <KPI label="Outstanding"      value={fmt(outstanding)}  Icon={AlertCircle} iconBg="bg-amber-50"  iconColor="text-amber-600"  borderColor="border-l-amber-500"  />
        <KPI label="Recovery Rate"    value={`${recoveryRate}%`} sub={`${paidCount} paid`} Icon={Percent} iconBg="bg-teal-50" iconColor="text-teal-600" borderColor="border-l-teal-500" />
        <KPI label="Active Subs"      value={activeCount}       Icon={CreditCard}  iconBg="bg-indigo-50" iconColor="text-indigo-600" borderColor="border-l-indigo-500" />
      </div>

      {/* ── Status Bar Card ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <StatusBar paid={paidCount} pending={pendingCount} overdue={overdueCount} total={data.length} />
      </div>

      {/* ── Filters ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-3.5 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm font-medium text-gray-500">
            <Filter size={14} /> Filters
          </div>

          <Select
            allowClear
            placeholder="Payment Status"
            value={filterPayment}
            onChange={v => setFilterPayment(v || null)}
            size="middle"
            style={{ width: 170 }}
          >
            <Option value="PAID">Paid</Option>
            <Option value="PENDING">Pending</Option>
            <Option value="UNPAID">Unpaid</Option>
            <Option value="OVERDUE">Overdue</Option>
          </Select>

          <Select
            allowClear
            placeholder="Subscription Status"
            value={filterStatus}
            onChange={v => setFilterStatus(v || null)}
            size="middle"
            style={{ width: 185 }}
          >
            <Option value="ACTIVE">Active</Option>
            <Option value="TRIAL">Trial</Option>
            <Option value="EXPIRED">Expired</Option>
            <Option value="CANCELLED">Cancelled</Option>
            <Option value="PENDING">Pending</Option>
          </Select>

          <Select
            allowClear
            placeholder="Billing Cycle"
            value={filterCycle}
            onChange={v => setFilterCycle(v || null)}
            size="middle"
            style={{ width: 150 }}
          >
            <Option value="Monthly">Monthly</Option>
            <Option value="Yearly">Yearly</Option>
          </Select>

          {planNames.length > 0 && (
            <Select
              allowClear
              placeholder="Plan Name"
              value={filterPlanName}
              onChange={v => setFilterPlanName(v || null)}
              size="middle"
              style={{ width: 160 }}
            >
              {planNames.map(p => <Option key={p} value={p}>{p}</Option>)}
            </Select>
          )}

          {hasFilter && (
            <button onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium border border-red-200 bg-red-50 px-2.5 py-1.5 rounded-lg">
              <XCircle size={12} /> Clear
            </button>
          )}

          <span className="ml-auto text-xs text-gray-400 font-medium">
            Showing <span className="text-gray-700 font-bold">{filtered.length}</span> of {data.length} records
          </span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (t) => `Total ${t} records`,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
          }}
          scroll={{ x: 1000 }}
          size="middle"
          rowClassName={(r) => {
            if (['OVERDUE', 'UNPAID'].includes(r.paidStatus)) return 'bg-rose-50/30'
            if (r.paidStatus === 'PAID') return 'bg-green-50/20'
            return ''
          }}
          locale={{ emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-gray-400">
                  {hasFilter ? 'No records match the selected filters' : 'No collection data found'}
                </span>
              }
            />
          )}}
        />
      </div>
    </div>
  )
}
